import { useEffect, useRef } from 'react'
import { DURATION } from '../../lib/motion'

export interface HeroAnimationProps {
  className?: string
}

interface PointerState {
  targetX: number
  targetY: number
  x: number
  y: number
  vx: number
  vy: number
  influence: number
  targetInfluence: number
  active: boolean
  lastClientX: number
  lastClientY: number
}

interface PrecomputedCell {
  x: number
  y: number
  nx: number
  ny: number
  diagStart: number
  spatialMask: number
  accentClearance: number
  rawInkBase: number
  phase1X: number
  phase1Y: number
  cosPhase2: number
  sinPhase2: number
  sinHighlight: number
  cosHighlight: number
}

const PALETTE = {
  bg: '#0A0A0B',
  inkRgb: '237, 237, 234', // #EDEDEA
  accentRgb: '255, 106, 61', // #FF6A3D
} as const

// Explicit vertical contour positions so primary amber wave (index 2) crosses directly behind h1 ("Felipe Madison")
// and subtitle (mobile ny 0.43..0.56, desktop ny 0.565..0.664) stays completely clear of amber
const MOBILE_CONTOUR_Y = [0.16, 0.25, 0.36, 0.49, 0.61, 0.72, 0.83] as const
const DESKTOP_CONTOUR_Y = [
  0.22, 0.31, 0.405, 0.49, 0.58, 0.66, 0.72, 0.79,
] as const

const INK_BUCKETS = [0.055, 0.11, 0.175, 0.25] as const
const AMBER_BUCKETS = [0.2, 0.36, 0.54] as const

function easeOutQuart(t: number): number {
  const clamped = Math.max(0, Math.min(1, t))
  const inv = 1 - clamped
  return 1 - inv * inv * inv * inv
}

function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t))
  const inv = 1 - clamped
  return 1 - inv * inv * inv
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

// Desktop horizontal attenuation factor for neutral isolines (x < 0.56 attenuated)
function desktopIsolineMask(nx: number): number {
  return 0.08 + 0.92 * smoothstep(0.3, 0.62, nx)
}

// Desktop clearance for secondary amber line & needle highlights (clears left text column including h1 & subtitle)
function desktopAccentTextClearance(nx: number): number {
  return smoothstep(0.62, 0.72, nx)
}

// Primary amber wave profile (passes continuously behind h1 "Felipe Madison" at ~0.36-0.42 alpha, stronger to the right)
function primaryAmberWaveAlpha(nx: number, isMobile: boolean): number {
  if (isMobile) {
    // Behind h1 text (nx 0.06..0.72): ~0.38 alpha; rises to ~0.50 on right margin
    const edgeIn = 0.65 + 0.35 * smoothstep(0.0, 0.08, nx)
    const rightBoost = 0.37 + 0.13 * smoothstep(0.66, 0.88, nx)
    return rightBoost * edgeIn
  }
  // Desktop: ~0.38 behind "Felipe Madison" (nx 0.08..0.54), rising smoothly to ~0.56 in the right open field
  const leftEdge = 0.65 + 0.35 * smoothstep(0.0, 0.1, nx)
  const rightField = 0.38 + 0.18 * smoothstep(0.5, 0.68, nx)
  const rightEdge = 1 - 0.2 * smoothstep(0.92, 1.0, nx)
  return rightField * leftEdge * rightEdge
}

// Pulse attenuation when crossing behind h1 letters vs open field
function primaryPulseFactor(nx: number, isMobile: boolean): number {
  if (isMobile) {
    return 0.44 + 0.56 * smoothstep(0.68, 0.86, nx)
  }
  return 0.46 + 0.54 * smoothstep(0.52, 0.68, nx)
}

// Mobile spatial readability mask for neutral needles & isolines
function mobileReadabilityMask(nx: number, ny: number): number {
  const enterY = smoothstep(0.22, 0.28, ny)
  const exitY = 1 - smoothstep(0.55, 0.64, ny)
  const inHeadingBandY = enterY * exitY
  const inTextColX = 1 - smoothstep(0.84, 0.96, nx)
  const inTextRect = inHeadingBandY * inTextColX
  return 1 - inTextRect * 0.26
}

// Mobile amber needle clearance: keeps needle amber highlights out of h1 and subtitle (ny 0.22..0.59) so only the primary wave crosses h1 and subtitle stays 0 px amber
function mobileAccentClearance(nx: number, ny: number): number {
  const enterY = smoothstep(0.19, 0.24, ny)
  const exitY = 1 - smoothstep(0.57, 0.63, ny)
  const inHeadingBandY = enterY * exitY
  const inTextColX = 1 - smoothstep(0.93, 0.99, nx)
  const inHeadingRect = inHeadingBandY * inTextColX
  return 1 - inHeadingRect
}

const TRAIL_SEGMENTS = 6

// Traça o contorno entre dois índices fracionários, interpolando as pontas
function traceContourRange(
  ctx: CanvasRenderingContext2D,
  xs: Float32Array,
  ys: Float32Array,
  lastIdx: number,
  from: number,
  to: number,
) {
  const i0 = Math.min(lastIdx - 1, Math.floor(from))
  const f0 = from - i0
  ctx.moveTo(xs[i0] + (xs[i0 + 1] - xs[i0]) * f0, ys[i0] + (ys[i0 + 1] - ys[i0]) * f0)
  for (let k = i0 + 1; k < to; k++) ctx.lineTo(xs[k], ys[k])
  const i1 = Math.min(lastIdx - 1, Math.floor(to))
  const f1 = to - i1
  ctx.lineTo(xs[i1] + (xs[i1 + 1] - xs[i1]) * f1, ys[i1] + (ys[i1 + 1] - ys[i1]) * f1)
}

export default function HeroAnimation({ className = '' }: HeroAnimationProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    const params = new URLSearchParams(window.location.search)
    const forcedIntroParam = params.get('heroIntro')
    const forcedIntro =
      forcedIntroParam !== null && !Number.isNaN(Number(forcedIntroParam))
        ? Math.max(0, Math.min(1, Number(forcedIntroParam)))
        : null

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let prefersReducedMotion =
      mediaQuery.matches || params.get('reducedMotion') === '1'

    let width = 0
    let height = 0
    let containerLeft = 0
    let containerDocTop = 0
    let dpr = 1
    let isMobile = false
    let rafId: number | null = null
    let isIntersecting = true
    let isPageVisible = !document.hidden
    let startTime: number | null = null
    let lastFrameTime = performance.now()
    let elapsedActiveTime = 0
    // Teto de densidade do canvas: começa em 1.5 e cai sozinho se o aparelho não sustentar ~50 fps
    let dprCap = 1.5
    let slowFrameEma = 1 / 60
    let framesSinceDprChange = 0

    // Offscreen static cache for background + architectural grid rails
    const gridCanvas = document.createElement('canvas')
    const gridCtx = gridCanvas.getContext('2d', { alpha: false })

    // Precomputed cells & cached contour gradients (rebuilt only on resize)
    let cells: PrecomputedCell[] = []
    let cachedContourGradients: Array<CanvasGradient | string> = []
    let precomputedSampleNx: Float32Array = new Float32Array(0)
    let precomputedSamplePx: Float32Array = new Float32Array(0)
    let precomputedEnvelope: Float32Array = new Float32Array(0)
    let precomputedSinSlow: Float32Array = new Float32Array(0)
    let precomputedCosSlow: Float32Array = new Float32Array(0)
    let precomputedSinFast: Float32Array = new Float32Array(0)
    let precomputedCosFast: Float32Array = new Float32Array(0)

    // Reusable typed buffers for batched needle drawing (zero GC pressure per frame)
    const inkBucketCoords: Float32Array[] = INK_BUCKETS.map(
      () => new Float32Array(3200),
    )
    const inkBucketCounts = new Int32Array(INK_BUCKETS.length)
    const amberBucketCoords: Float32Array[] = AMBER_BUCKETS.map(
      () => new Float32Array(1200),
    )
    const amberBucketCounts = new Int32Array(AMBER_BUCKETS.length)
    const fiducialDotCoords = new Float32Array(800)

    // Preallocated contour point buffers
    const maxSampleSteps = 96
    const contourPointsX = new Float32Array(maxSampleSteps + 1)
    const contourPointsY = new Float32Array(maxSampleSteps + 1)
    const contourPointsNx = new Float32Array(maxSampleSteps + 1)
    const contourPointsNy = new Float32Array(maxSampleSteps + 1)

    const pointer: PointerState = {
      targetX: 0.78,
      targetY: 0.48,
      x: 0.78,
      y: 0.48,
      vx: 0,
      vy: 0,
      influence: 0,
      targetInfluence: 0,
      active: false,
      lastClientX: -9999,
      lastClientY: -9999,
    }

    const rebuildStaticCaches = () => {
      isMobile = width < 640
      const cellSize = isMobile ? 32 : 42
      const cols = Math.ceil(width / cellSize) + 1
      const rows = Math.ceil(height / cellSize) + 1
      const offsetX = (width - (cols - 1) * cellSize) * 0.5
      const offsetY = (height - (rows - 1) * cellSize) * 0.5

      // 1. Render static background + architectural grid rails once to offscreen canvas
      gridCanvas.width = Math.floor(width * dpr)
      gridCanvas.height = Math.floor(height * dpr)
      if (gridCtx) {
        gridCtx.save()
        gridCtx.scale(dpr, dpr)
        gridCtx.fillStyle = PALETTE.bg
        gridCtx.fillRect(0, 0, width, height)

        const gridAlpha = isMobile ? 0.036 : 0.04
        gridCtx.strokeStyle = `rgba(${PALETTE.inkRgb}, ${gridAlpha})`
        gridCtx.lineWidth = 1
        gridCtx.beginPath()
        for (let c = 0; c < cols; c += 2) {
          const x = Math.round(offsetX + c * cellSize) + 0.5
          gridCtx.moveTo(x, 0)
          gridCtx.lineTo(x, height)
        }
        for (let r = 0; r < rows; r += 2) {
          const y = Math.round(offsetY + r * cellSize) + 0.5
          gridCtx.moveTo(0, y)
          gridCtx.lineTo(width, y)
        }
        gridCtx.stroke()
        gridCtx.restore()
      }

      // 2. Precompute needle positions & static masks
      const nextCells: PrecomputedCell[] = []
      for (let r = 0; r < rows; r++) {
        const y = offsetY + r * cellSize
        const ny = y / height
        const edgeMaskY = isMobile
          ? smoothstep(0.0, 0.06, ny) * smoothstep(1.0, 0.92, ny)
          : smoothstep(0.0, 0.1, ny) * smoothstep(1.0, 0.88, ny)

        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * cellSize
          const nx = x / width
          const edgeMaskX = isMobile
            ? smoothstep(0.0, 0.04, nx) * smoothstep(1.0, 0.96, nx)
            : smoothstep(0.0, 0.08, nx) * smoothstep(1.0, 0.92, nx)

          let readabilityMask: number
          if (isMobile) {
            readabilityMask = mobileReadabilityMask(nx, ny)
          } else {
            const textZoneDx = (nx - 0.32) / 0.36
            const textZoneDy = (ny - 0.48) / 0.35
            const textZoneDist = Math.sqrt(
              textZoneDx * textZoneDx + textZoneDy * textZoneDy,
            )
            readabilityMask = 0.12 + 0.88 * smoothstep(0.28, 1.18, textZoneDist)
          }

          const spatialMask = readabilityMask * edgeMaskX * edgeMaskY
          if (spatialMask <= 0.004) continue

          const accentClearance = isMobile
            ? mobileAccentClearance(nx, ny)
            : desktopAccentTextClearance(nx)

          const diagNorm = nx * 0.65 + ny * 0.35
          const phase2XY = ny * 4.8 - nx * 2.4
          const highlightPhase = nx * 5.5 - ny * 3.2

          nextCells.push({
            x,
            y,
            nx,
            ny,
            diagStart: diagNorm * 0.38,
            spatialMask,
            accentClearance,
            rawInkBase: isMobile ? 0.16 : 0.11,
            phase1X: nx * 4.2,
            phase1Y: ny * 3.1,
            cosPhase2: Math.cos(phase2XY),
            sinPhase2: Math.sin(phase2XY),
            sinHighlight: Math.sin(highlightPhase),
            cosHighlight: Math.cos(highlightPhase),
          })
        }
      }
      cells = nextCells

      // 3. Precompute contour horizontal sample coordinates & cached horizontal gradients
      const sampleSteps = isMobile ? 56 : 84
      precomputedSampleNx = new Float32Array(sampleSteps + 1)
      precomputedSamplePx = new Float32Array(sampleSteps + 1)
      precomputedEnvelope = new Float32Array(sampleSteps + 1)
      precomputedSinSlow = new Float32Array(sampleSteps + 1)
      precomputedCosSlow = new Float32Array(sampleSteps + 1)
      precomputedSinFast = new Float32Array(sampleSteps + 1)
      precomputedCosFast = new Float32Array(sampleSteps + 1)
      for (let s = 0; s <= sampleSteps; s++) {
        const nx = s / sampleSteps
        precomputedSampleNx[s] = nx
        precomputedSamplePx[s] = nx * width
        precomputedEnvelope[s] = 0.35 + 0.65 * Math.sin(nx * Math.PI)
        precomputedSinSlow[s] = Math.sin(nx * 4.5)
        precomputedCosSlow[s] = Math.cos(nx * 4.5)
        precomputedSinFast[s] = Math.sin(nx * 8.2)
        precomputedCosFast[s] = Math.cos(nx * 8.2)
      }

      const contourYList = isMobile ? MOBILE_CONTOUR_Y : DESKTOP_CONTOUR_Y
      const contourCount = contourYList.length
      const primaryIndex = 2 // Crosses directly behind h1 ("Felipe Madison") on both mobile & desktop
      const secondaryIndex = isMobile ? 5 : 6 // Stays below subtitle in the lower CTA zone

      const stops = isMobile
        ? [0, 0.12, 0.35, 0.65, 0.78, 0.9, 1]
        : [0, 0.12, 0.32, 0.48, 0.56, 0.64, 0.72, 0.88, 1]

      cachedContourGradients = []
      for (let i = 0; i < contourCount; i++) {
        const normIndex = i / (contourCount - 1)
        const baseNormY = contourYList[i]
        const isPrimary = i === primaryIndex
        const isSecondary = i === secondaryIndex
        const distFromCenter = Math.abs(normIndex - 0.5) * 2

        const grad = ctx.createLinearGradient(0, 0, width, 0)

        if (isPrimary) {
          // Primary amber wave behind h1 ("Felipe Madison"): continuous across full width, ~0.38 behind text, ~0.52-0.56 outside text
          for (const stopNx of stops) {
            const a = primaryAmberWaveAlpha(stopNx, isMobile)
            grad.addColorStop(
              stopNx,
              `rgba(${PALETTE.accentRgb}, ${a.toFixed(4)})`,
            )
          }
        } else if (isSecondary) {
          // Secondary amber wave stays in lower CTA region, clear of subtitle
          const baseSecondaryAlpha = isMobile ? 0.22 : 0.18
          for (const stopNx of stops) {
            const mask = isMobile
              ? mobileReadabilityMask(stopNx, baseNormY) *
                mobileAccentClearance(stopNx, baseNormY)
              : desktopIsolineMask(stopNx) * desktopAccentTextClearance(stopNx)
            const a = baseSecondaryAlpha * mask
            grad.addColorStop(
              stopNx,
              `rgba(${PALETTE.accentRgb}, ${a.toFixed(4)})`,
            )
          }
        } else {
          // Neutral ink isolines
          const baseNeutralAlpha = Math.max(
            isMobile ? 0.15 : 0.045,
            (isMobile ? 0.23 : 0.14) - distFromCenter * (isMobile ? 0.06 : 0.07),
          )
          for (const stopNx of stops) {
            const mask = isMobile
              ? mobileReadabilityMask(stopNx, baseNormY)
              : desktopIsolineMask(stopNx)
            const a = baseNeutralAlpha * mask
            grad.addColorStop(
              stopNx,
              `rgba(${PALETTE.inkRgb}, ${a.toFixed(4)})`,
            )
          }
        }

        cachedContourGradients.push(grad)
      }
    }

    const updateCanvasSize = () => {
      const rect = container.getBoundingClientRect()
      const nextWidth = Math.max(1, Math.floor(rect.width))
      const nextHeight = Math.max(1, Math.floor(rect.height))
      containerLeft = rect.left
      containerDocTop = rect.top + window.scrollY
      const nextDpr = Math.min(window.devicePixelRatio || 1, dprCap)

      if (nextWidth === width && nextHeight === height && nextDpr === dpr) {
        return
      }

      width = nextWidth
      height = nextHeight
      dpr = nextDpr

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      rebuildStaticCaches()

      if (prefersReducedMotion || forcedIntro !== null) {
        renderFrame(
          forcedIntro !== null ? forcedIntro * DURATION.heroIntro : 2.4,
          0,
        )
      }
    }

    const renderFrame = (timeSec: number, dt: number) => {
      if (width <= 0 || height <= 0 || !isIntersecting) return

      const introDuration = DURATION.heroIntro
      const rawIntro =
        forcedIntro !== null
          ? forcedIntro
          : prefersReducedMotion
            ? 1
            : Math.min(1, timeSec / introDuration)
      const isIntroDone = rawIntro >= 0.999

      // 1 & 2. Fast 1:1 device-pixel blit of cached background + architectural grid before scaling context
      if (rawIntro >= 0.55) {
        ctx.drawImage(gridCanvas, 0, 0)
      } else {
        ctx.fillStyle = PALETTE.bg
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        const gridIntroFactor = easeOutCubic(smoothstep(0.0, 0.55, rawIntro))
        if (gridIntroFactor > 0.01) {
          ctx.globalAlpha = gridIntroFactor
          ctx.drawImage(gridCanvas, 0, 0)
          ctx.globalAlpha = 1
        }
      }

      ctx.save()
      ctx.scale(dpr, dpr)

      // Smooth pointer spring physics
      const springLerp = 1 - Math.exp(-dt * 7.5)
      const prevX = pointer.x
      const prevY = pointer.y
      pointer.x += (pointer.targetX - pointer.x) * springLerp
      pointer.y += (pointer.targetY - pointer.y) * springLerp
      pointer.vx = dt > 0 ? (pointer.x - prevX) / dt : 0
      pointer.vy = dt > 0 ? (pointer.y - prevY) / dt : 0
      pointer.influence +=
        (pointer.targetInfluence - pointer.influence) * (1 - Math.exp(-dt * 5.0))

      // 3. Batched precision vector needles (grouped into 4 ink opacity buckets + 3 amber buckets)
      const needleLengthBase = isMobile ? 11.5 : 13.5
      const inkEnergyRange = isMobile ? 0.14 : 0.15
      const fieldTime = prefersReducedMotion ? 1.2 : timeSec
      const tWave1A = fieldTime * 0.55
      const tWave1B = fieldTime * 0.35
      const tWave2 = fieldTime * 0.42
      const cosTWave2 = Math.cos(tWave2)
      const sinTWave2 = Math.sin(tWave2)
      const tHighlight = prefersReducedMotion ? 0.8 : timeSec * 1.1
      const cosTHighlight = Math.cos(tHighlight)
      const sinTHighlight = Math.sin(tHighlight)
      const hasPointer = pointer.influence > 0.001
      const aspect = width / Math.max(1, height)
      const px = pointer.x
      const py = pointer.y
      const pInf = pointer.influence

      inkBucketCounts.fill(0)
      amberBucketCounts.fill(0)
      let fiducialDotCount = 0

      const cellCount = cells.length
      for (let idx = 0; idx < cellCount; idx++) {
        const cell = cells[idx]
        const cellIntro = isIntroDone
          ? 1
          : easeOutQuart(
              smoothstep(cell.diagStart, cell.diagStart + 0.52, rawIntro),
            )
        if (cellIntro <= 0.005) continue

        const wave1 = Math.sin(
          cell.phase1X - tWave1A + Math.cos(cell.phase1Y + tWave1B),
        )
        const wave2 = cell.cosPhase2 * cosTWave2 - cell.sinPhase2 * sinTWave2
        let angle = (wave1 * 0.65 + wave2 * 0.45) * 0.78
        let energy = (wave1 + wave2) * 0.25 + 0.5

        let accentMix = 0
        if (hasPointer) {
          const dx = (cell.nx - px) * aspect
          const dy = cell.ny - py
          if (Math.abs(dx) < 0.42 && Math.abs(dy) < 0.42) {
            const distSq = dx * dx + dy * dy
            if (distSq < 0.175) {
              const falloff = Math.exp(-distSq * 19.38) * pInf
              if (falloff > 0.002) {
                const radialAngle = Math.atan2(dy, dx)
                const swirlAngle = radialAngle + Math.PI * 0.38
                const delta = Math.atan2(
                  Math.sin(swirlAngle - angle),
                  Math.cos(swirlAngle - angle),
                )
                angle += delta * falloff * 0.85
                energy = Math.min(1, energy + falloff * 0.65)
              }
              accentMix = pInf * Math.exp(-distSq * 20.66)
            }
          }
        }

        const currentAngle = angle * cellIntro
        const halfLen =
          needleLengthBase * cellIntro * (0.72 + energy * 0.38) * 0.5
        const dxSeg = Math.cos(currentAngle) * halfLen
        const dySeg = Math.sin(currentAngle) * halfLen
        const x0 = cell.x - dxSeg
        const y0 = cell.y - dySeg
        const x1 = cell.x + dxSeg
        const y1 = cell.y + dySeg

        let totalAccent = 0
        if (cell.accentClearance > 0.01) {
          const rawHarmonic =
            cell.sinHighlight * cosTHighlight -
            cell.cosHighlight * sinTHighlight -
            0.72
          const harmonicHighlight = rawHarmonic > 0 ? rawHarmonic * 2.5 : 0
          totalAccent =
            Math.min(1, accentMix + harmonicHighlight * 0.45) *
            cell.accentClearance
        }

        const baseAlpha =
          (cell.rawInkBase + energy * inkEnergyRange) *
          cell.spatialMask *
          cellIntro

        if (totalAccent > 0.12) {
          const amberAlpha = Math.min(
            isMobile ? 0.52 : 0.7,
            (baseAlpha + totalAccent * (isMobile ? 0.28 : 0.36)) *
              cell.spatialMask,
          )
          const bIdx = amberAlpha < 0.28 ? 0 : amberAlpha < 0.45 ? 1 : 2
          const offset = amberBucketCounts[bIdx]
          const buf = amberBucketCoords[bIdx]
          if (offset + 4 <= buf.length) {
            buf[offset] = x0
            buf[offset + 1] = y0
            buf[offset + 2] = x1
            buf[offset + 3] = y1
            amberBucketCounts[bIdx] = offset + 4
          }

          if (
            totalAccent > 0.28 &&
            cellIntro > 0.7 &&
            fiducialDotCount + 2 <= fiducialDotCoords.length
          ) {
            fiducialDotCoords[fiducialDotCount] = x1
            fiducialDotCoords[fiducialDotCount + 1] = y1
            fiducialDotCount += 2
          }
        } else {
          if (baseAlpha < 0.025) continue
          const bIdx =
            baseAlpha < 0.08
              ? 0
              : baseAlpha < 0.14
                ? 1
                : baseAlpha < 0.21
                  ? 2
                  : 3
          const offset = inkBucketCounts[bIdx]
          const buf = inkBucketCoords[bIdx]
          if (offset + 4 <= buf.length) {
            buf[offset] = x0
            buf[offset + 1] = y0
            buf[offset + 2] = x1
            buf[offset + 3] = y1
            inkBucketCounts[bIdx] = offset + 4
          }
        }
      }

      ctx.lineCap = 'round'
      ctx.lineWidth = 1
      for (let b = 0; b < INK_BUCKETS.length; b++) {
        const count = inkBucketCounts[b]
        if (count === 0) continue
        const buf = inkBucketCoords[b]
        ctx.strokeStyle = `rgba(${PALETTE.inkRgb}, ${INK_BUCKETS[b]})`
        ctx.beginPath()
        for (let k = 0; k < count; k += 4) {
          ctx.moveTo(buf[k], buf[k + 1])
          ctx.lineTo(buf[k + 2], buf[k + 3])
        }
        ctx.stroke()
      }

      ctx.lineWidth = 1.25
      for (let b = 0; b < AMBER_BUCKETS.length; b++) {
        const count = amberBucketCounts[b]
        if (count === 0) continue
        const buf = amberBucketCoords[b]
        ctx.strokeStyle = `rgba(${PALETTE.accentRgb}, ${AMBER_BUCKETS[b]})`
        ctx.beginPath()
        for (let k = 0; k < count; k += 4) {
          ctx.moveTo(buf[k], buf[k + 1])
          ctx.lineTo(buf[k + 2], buf[k + 3])
        }
        ctx.stroke()
      }

      if (fiducialDotCount > 0) {
        ctx.fillStyle = `rgba(${PALETTE.accentRgb}, 0.42)`
        ctx.beginPath()
        for (let k = 0; k < fiducialDotCount; k += 2) {
          const dx = fiducialDotCoords[k]
          const dy = fiducialDotCoords[k + 1]
          ctx.moveTo(dx + 1.35, dy)
          ctx.arc(dx, dy, 1.35, 0, Math.PI * 2)
        }
        ctx.fill()
      }

      // 4. Harmonic signal contour isolines (using cached gradients + trig addition identity)
      const contourYList = isMobile ? MOBILE_CONTOUR_Y : DESKTOP_CONTOUR_Y
      const contourCount = contourYList.length
      const sampleSteps = precomputedSampleNx.length - 1
      const contourReveal = isIntroDone
        ? 1
        : easeOutQuart(smoothstep(0.18, 0.96, rawIntro))

      if (contourReveal > 0.01 && sampleSteps > 0) {
        const maxDrawX = width * contourReveal
        const primaryIndex = 2 // Directly behind h1 ("Felipe Madison")
        const secondaryIndex = isMobile ? 5 : 6
        const t = prefersReducedMotion ? 1.8 : timeSec
        const tSlow = t * 0.72
        const tFast = t * 0.45

        if (!isIntroDone) {
          ctx.globalAlpha = contourReveal
        }

        for (let i = 0; i < contourCount; i++) {
          const isPrimaryAccentLine = i === primaryIndex
          const isSecondaryAccentLine = i === secondaryIndex
          const baseNormY = contourYList[i]
          const phaseOffset = i * 0.58
          const phaseOffsetFast = phaseOffset * 0.7
          const slowShift = -tSlow + phaseOffset
          const cosSlowShift = Math.cos(slowShift)
          const sinSlowShift = Math.sin(slowShift)
          const fastShift = tFast - phaseOffsetFast
          const cosFastShift = Math.cos(fastShift)
          const sinFastShift = Math.sin(fastShift)

          // Keep primary wave amplitude controlled so it stays squarely behind h1 and never touches subtitle
          const waveAmpScale = isPrimaryAccentLine
            ? isMobile
              ? 0.45
              : 0.72
            : isMobile
              ? 0.58
              : 0.92

          ctx.beginPath()
          let ptCount = 0

          for (let s = 0; s <= sampleSteps; s++) {
            const pxCoord = precomputedSamplePx[s]
            if (pxCoord > maxDrawX) break
            const nx = precomputedSampleNx[s]
            const env = precomputedEnvelope[s]

            const sinTerm =
              precomputedSinSlow[s] * cosSlowShift +
              precomputedCosSlow[s] * sinSlowShift
            const cosTerm =
              precomputedCosFast[s] * cosFastShift -
              precomputedSinFast[s] * sinFastShift
            const harmonicY = (sinTerm * 0.045 + cosTerm * 0.016) * waveAmpScale

            let pointerDeflection = 0
            if (hasPointer) {
              const dx = nx - px
              const dy = baseNormY - py
              if (Math.abs(dx) < 0.36 && Math.abs(dy) < 0.36) {
                const distSq = dx * dx * 1.4 + dy * dy
                if (distSq < 0.16) {
                  const push = Math.exp(-distSq * 18.18) * pInf
                  pointerDeflection =
                    (dy >= 0 ? 1 : -1) *
                    Math.min(0.05, Math.abs(dy) + 0.015) *
                    push *
                    0.75
                }
              }
            }

            const ny = baseNormY + (harmonicY + pointerDeflection) * env
            const pyCoord = ny * height

            contourPointsX[ptCount] = pxCoord
            contourPointsY[ptCount] = pyCoord
            contourPointsNx[ptCount] = nx
            contourPointsNy[ptCount] = ny
            ptCount++

            if (s === 0) {
              ctx.moveTo(pxCoord, pyCoord)
            } else {
              ctx.lineTo(pxCoord, pyCoord)
            }
          }

          if (ptCount > 1) {
            ctx.strokeStyle = cachedContourGradients[i]
            ctx.lineWidth = isPrimaryAccentLine
              ? 1.45
              : isSecondaryAccentLine
                ? 1.1
                : 1.0
            ctx.stroke()

            // 5. Telemetry signal pulse packet travelling along the primary amber wave behind "Felipe Madison"
            // Segmented alpha trail + soft amber halo + white core node (matching SectionDivider & ScrollProgress)
            if (isPrimaryAccentLine && ptCount > 8) {
              const localT = prefersReducedMotion
                ? 0.72
                : forcedIntro !== null
                  ? 0.72
                  : (timeSec * 0.24) % 1
              const pulseEnvelope =
                prefersReducedMotion || forcedIntro !== null
                  ? 1
                  : Math.sin(localT * Math.PI)
              // Posição contínua (índice fracionário): o nó desliza entre as amostras em vez de saltar de ponto em ponto.
              const lastIdx = ptCount - 1
              const headPos = Math.min(lastIdx, localT * lastIdx)
              const maxTrail = isMobile ? 10 : 15
              const tailPos = Math.max(0, headPos - maxTrail)
              const trailLen = headPos - tailPos

              if (trailLen >= 3) {
                const headI = Math.min(lastIdx - 1, Math.floor(headPos))
                const headFrac = headPos - headI
                const endNx =
                  contourPointsNx[headI] +
                  (contourPointsNx[headI + 1] - contourPointsNx[headI]) * headFrac
                const endX =
                  contourPointsX[headI] +
                  (contourPointsX[headI + 1] - contourPointsX[headI]) * headFrac
                const endY =
                  contourPointsY[headI] +
                  (contourPointsY[headI + 1] - contourPointsY[headI]) * headFrac
                const pulseSpatialFactor =
                  primaryPulseFactor(endNx, isMobile) *
                  (0.35 + 0.65 * pulseEnvelope)

                if (pulseSpatialFactor > 0.04) {
                  ctx.lineWidth = 2.15
                  // Rastro em 6 faixas de opacidade crescente até a cabeça
                  for (let seg = 0; seg < TRAIL_SEGMENTS; seg++) {
                    const a = tailPos + (trailLen * seg) / TRAIL_SEGMENTS
                    const b = tailPos + (trailLen * (seg + 1)) / TRAIL_SEGMENTS
                    const ramp = (seg + 1) / TRAIL_SEGMENTS
                    ctx.strokeStyle = `rgba(${PALETTE.accentRgb}, ${(0.92 * ramp * ramp * pulseSpatialFactor).toFixed(3)})`
                    ctx.beginPath()
                    traceContourRange(ctx, contourPointsX, contourPointsY, lastIdx, a, b)
                    ctx.stroke()
                  }

                  // Soft amber halo around node head
                  ctx.fillStyle = `rgba(${PALETTE.accentRgb}, ${(0.2 * pulseSpatialFactor).toFixed(3)})`
                  ctx.beginPath()
                  ctx.arc(endX, endY, 4.4, 0, Math.PI * 2)
                  ctx.fill()

                  // Precision white node head
                  ctx.fillStyle = `rgba(${PALETTE.inkRgb}, ${(0.94 * pulseSpatialFactor).toFixed(3)})`
                  ctx.beginPath()
                  ctx.arc(endX, endY, 1.9, 0, Math.PI * 2)
                  ctx.fill()
                }
              }
            }
          }
        }

        if (!isIntroDone) {
          ctx.globalAlpha = 1
        }
      }

      // 6. Technical corner fiducial markers
      const frameAlpha = isIntroDone
        ? 0.28
        : easeOutCubic(smoothstep(0.15, 0.85, rawIntro)) * 0.28
      if (frameAlpha > 0.01) {
        const sideInset = isMobile ? 16 : 28
        const bottomInset = isMobile ? 16 : 28
        const topInset = isMobile ? 76 : 88
        const arm = 8
        ctx.strokeStyle = `rgba(${PALETTE.inkRgb}, ${frameAlpha.toFixed(3)})`
        ctx.lineWidth = 1

        ctx.beginPath()
        ctx.moveTo(sideInset, topInset + arm)
        ctx.lineTo(sideInset, topInset)
        ctx.lineTo(sideInset + arm, topInset)
        ctx.moveTo(width - sideInset - arm, topInset)
        ctx.lineTo(width - sideInset, topInset)
        ctx.lineTo(width - sideInset, topInset + arm)
        ctx.moveTo(sideInset, height - bottomInset - arm)
        ctx.lineTo(sideInset, height - bottomInset)
        ctx.lineTo(sideInset + arm, height - bottomInset)
        ctx.moveTo(width - sideInset - arm, height - bottomInset)
        ctx.lineTo(width - sideInset, height - bottomInset)
        ctx.lineTo(width - sideInset, height - bottomInset - arm)
        ctx.stroke()
      }

      ctx.restore()
    }

    const tick = (now: number) => {
      if (startTime === null) {
        startTime = now
        lastFrameTime = now
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000))
      lastFrameTime = now
      elapsedActiveTime += dt

      renderFrame(elapsedActiveTime, dt)

      // Qualidade adaptativa: se a média de quadro passar de 20 ms, reduz a densidade do canvas
      slowFrameEma += (dt - slowFrameEma) * 0.08
      framesSinceDprChange++
      if (
        elapsedActiveTime > DURATION.heroIntro + 0.6 &&
        framesSinceDprChange > 90 &&
        slowFrameEma > 0.02 &&
        dprCap > 1 &&
        Math.min(window.devicePixelRatio || 1, dprCap) > 1
      ) {
        dprCap = Math.max(1, dprCap - 0.25)
        framesSinceDprChange = 0
        slowFrameEma = 1 / 60
        updateCanvasSize()
      }

      if (shouldRunLoop()) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        rafId = null
      }
    }

    const shouldRunLoop = () =>
      !prefersReducedMotion &&
      forcedIntro === null &&
      isIntersecting &&
      isPageVisible

    const syncLoopState = () => {
      if (shouldRunLoop()) {
        if (rafId === null) {
          lastFrameTime = performance.now()
          rafId = window.requestAnimationFrame(tick)
        }
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    updateCanvasSize()
    if (prefersReducedMotion || forcedIntro !== null) {
      renderFrame(
        forcedIntro !== null ? forcedIntro * DURATION.heroIntro : 2.4,
        0.016,
      )
    } else {
      syncLoopState()
    }

    const resizeObserver = new ResizeObserver(() => {
      updateCanvasSize()
    })
    resizeObserver.observe(container)

    // Skip drawing & pause loop when hero is less than 10% visible
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) {
          isIntersecting =
            entry.isIntersecting && entry.intersectionRatio >= 0.1
          if (!isIntersecting) {
            pointer.targetInfluence = 0
            pointer.active = false
          }
          syncLoopState()
        }
      },
      { threshold: [0, 0.1] },
    )
    intersectionObserver.observe(container)

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden
      syncLoopState()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches
      if (prefersReducedMotion) {
        syncLoopState()
        renderFrame(2.4, 0)
      } else {
        syncLoopState()
      }
    }
    mediaQuery.addEventListener('change', handleMotionChange)

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion || e.pointerType === 'touch' || !isIntersecting)
        return

      // Ignore synthetic pointermove events emitted by browser during wheel scrolling
      if (
        Math.abs(e.clientX - pointer.lastClientX) < 1 &&
        Math.abs(e.clientY - pointer.lastClientY) < 1
      ) {
        return
      }
      pointer.lastClientX = e.clientX
      pointer.lastClientY = e.clientY

      if (width <= 0 || height <= 0) return
      const localX = e.clientX - containerLeft
      const localY = e.clientY - (containerDocTop - window.scrollY)

      if (localX < 0 || localX > width || localY < 0 || localY > height) {
        pointer.targetInfluence = 0
        pointer.active = false
        return
      }

      pointer.targetX = localX / width
      pointer.targetY = localY / height
      pointer.targetInfluence = 1
      pointer.active = true
    }

    const handlePointerLeave = () => {
      pointer.targetInfluence = 0
      pointer.active = false
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerleave', handlePointerLeave, {
      passive: true,
    })

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      mediaQuery.removeEventListener('change', handleMotionChange)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`.trim()}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block h-full w-full"
      />
    </div>
  )
}
