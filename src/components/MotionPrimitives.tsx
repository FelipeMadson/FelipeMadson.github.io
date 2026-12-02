import { motion, useReducedMotion } from 'motion/react'
import { type ReactNode, useEffect, useId, useRef } from 'react'
import { DURATION, EASE_OUT_EXPO, VIEWPORT_ONCE } from '../lib/motion'

interface LineRevealProps {
  children: ReactNode
  delay?: number
  className?: string
}

export function LineReveal({
  children,
  delay = 0,
  className = '',
}: LineRevealProps) {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return <span className={`block ${className}`.trim()}>{children}</span>
  }

  return (
    <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
      <motion.span
        className={`block ${className}`.trim()}
        initial={{ y: '104%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{
          duration: DURATION.heroLine,
          delay,
          ease: EASE_OUT_EXPO,
        }}
      >
        {children}
      </motion.span>
    </span>
  )
}

interface RevealProps {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  immediate?: boolean
}

export function Reveal({
  children,
  delay = 0,
  y = 14,
  className = '',
  immediate = false,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>
  }

  if (immediate) {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0, y }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: DURATION.reveal,
          delay,
          ease: EASE_OUT_EXPO,
        }}
      >
        {children}
      </motion.div>
    )
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{
        duration: DURATION.reveal,
        delay,
        ease: EASE_OUT_EXPO,
      }}
    >
      {children}
    </motion.div>
  )
}

export function ScrollProgress() {
  const prefersReducedMotion = useReducedMotion()
  const barRef = useRef<HTMLDivElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (prefersReducedMotion) return
    const bar = barRef.current
    const tip = tipRef.current
    if (!bar || !tip) return

    let maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight,
    )
    let rafId: number | null = null

    const applyProgress = () => {
      rafId = null
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll))
      bar.style.transform = `scaleX(${progress.toFixed(4)})`
      tip.style.transform = `translate3d(${((progress - 1) * 100).toFixed(3)}%, 0, 0)`
      const opacity =
        progress < 0.012
          ? progress / 0.012
          : progress > 0.992
            ? 1 - ((progress - 0.992) / 0.008) * 0.1
            : 1
      tip.style.opacity = opacity.toFixed(3)
    }

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyProgress)
      }
    }

    const updateDimensions = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      )
      applyProgress()
    }

    const resizeObserver = new ResizeObserver(updateDimensions)
    resizeObserver.observe(document.documentElement)
    window.addEventListener('resize', updateDimensions, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })

    applyProgress()

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
      resizeObserver.disconnect()
      window.removeEventListener('resize', updateDimensions)
      window.removeEventListener('scroll', onScroll)
    }
  }, [prefersReducedMotion])

  if (prefersReducedMotion) {
    return null
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] overflow-hidden"
    >
      <div
        ref={barRef}
        className="absolute inset-x-0 top-[1px] h-px origin-left bg-[#FF6A3D]/55 will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
      <div
        ref={tipRef}
        className="absolute inset-x-0 top-0 flex h-[3px] items-center justify-end will-change-transform"
        style={{ transform: 'translate3d(-100%, 0, 0)', opacity: 0 }}
      >
        <span
          className="block h-px w-8"
          style={{
            background:
              'linear-gradient(90deg, rgba(255, 106, 61, 0) 0%, rgba(255, 106, 61, 0.55) 60%, #FF6A3D 100%)',
          }}
        />
        <span className="block h-[3px] w-[3px] shrink-0 rounded-full bg-[#EDEDEA] shadow-[0_0_7px_rgba(255,106,61,0.75)]" />
      </div>
    </div>
  )
}

const DIVIDER_HEIGHT = 12
const DIVIDER_BASE_Y = 7
let dividerInstanceCount = 0

interface WaveSnapshot {
  width: number
  waveHalf: number
  crest: number
  top: number
  tailStart: number
  glow: number
}

function easeInOutSine(t: number): number {
  return 0.5 * (1 - Math.cos(Math.PI * t))
}

function computeWaveSnapshot(rawProgress: number, rawWidth: number): WaveSnapshot {
  const width = Math.max(rawWidth, 240)
  const isCompact = width < 480
  const waveHalf = isCompact ? 38 : 58
  const trailSpan = isCompact ? 72 : 112
  const maxAmp = isCompact ? 3.85 : 4.35

  const clamped = Math.max(0, Math.min(1, rawProgress))
  const eased = easeInOutSine(clamped)
  const span = Math.max(width - waveHalf * 2, 1)
  const crest = waveHalf + eased * span

  const sinEnv = Math.sin(clamped * Math.PI)
  const amp = maxAmp * Math.pow(sinEnv, 1.3)
  const top = DIVIDER_BASE_Y - amp
  const tailStart = Math.max(0, crest - trailSpan)
  const glow = Math.pow(sinEnv, 0.72)

  return {
    width,
    waveHalf,
    crest,
    top,
    tailStart,
    glow,
  }
}

function formatBasePath({ width, waveHalf, crest, top }: WaveSnapshot): string {
  const x0 = (crest - waveHalf).toFixed(2)
  const c1 = (crest - waveHalf * 0.55).toFixed(2)
  const c2 = (crest - waveHalf * 0.34).toFixed(2)
  const cx = crest.toFixed(2)
  const cy = top.toFixed(2)
  const c3 = (crest + waveHalf * 0.34).toFixed(2)
  const c4 = (crest + waveHalf * 0.55).toFixed(2)
  const x1 = (crest + waveHalf).toFixed(2)

  return `M 0 ${DIVIDER_BASE_Y} L ${x0} ${DIVIDER_BASE_Y} C ${c1} ${DIVIDER_BASE_Y}, ${c2} ${cy}, ${cx} ${cy} C ${c3} ${cy}, ${c4} ${DIVIDER_BASE_Y}, ${x1} ${DIVIDER_BASE_Y} L ${width} ${DIVIDER_BASE_Y}`
}

function formatTrailPath({
  waveHalf,
  crest,
  top,
  tailStart,
}: WaveSnapshot): string {
  const start = tailStart.toFixed(2)
  const bendStart = Math.max(tailStart, crest - waveHalf).toFixed(2)
  const c1 = (crest - waveHalf * 0.55).toFixed(2)
  const c2 = (crest - waveHalf * 0.34).toFixed(2)
  const cx = crest.toFixed(2)
  const cy = top.toFixed(2)

  return `M ${start} ${DIVIDER_BASE_Y} L ${bendStart} ${DIVIDER_BASE_Y} C ${c1} ${DIVIDER_BASE_Y}, ${c2} ${cy}, ${cx} ${cy}`
}

export function SectionDivider({ className = '' }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const gradientRef = useRef<SVGLinearGradientElement>(null)
  const basePathRef = useRef<SVGPathElement>(null)
  const trailPathRef = useRef<SVGPathElement>(null)
  const nodeGroupRef = useRef<SVGGElement>(null)
  const haloRef = useRef<SVGCircleElement>(null)
  const coreRef = useRef<SVGCircleElement>(null)
  const gradientId = useId()
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    const container = containerRef.current
    const svg = svgRef.current
    const gradient = gradientRef.current
    const basePath = basePathRef.current
    const trailPath = trailPathRef.current
    const nodeGroup = nodeGroupRef.current
    const halo = haloRef.current
    const core = coreRef.current

    if (
      !container ||
      !svg ||
      !gradient ||
      !basePath ||
      !trailPath ||
      !nodeGroup ||
      !halo ||
      !core
    ) {
      return
    }

    const instanceSlot = dividerInstanceCount++ % 4
    const params = new URLSearchParams(window.location.search)
    const isReduced =
      Boolean(prefersReducedMotion) || params.get('reducedMotion') === '1'

    let currentWidth = Math.max(
      Math.round(container.getBoundingClientRect().width),
      320,
    )
    let isInView = false
    let isPageVisible = !document.hidden
    let rafId: number | null = null
    let lastTime: number | null = null
    // Start at a staggered organic phase so visible dividers never align identically or start invisible
    let cycleElapsed = DURATION.dividerWave * (0.2 + instanceSlot * 0.08)
    const totalCycle = DURATION.dividerWave + DURATION.dividerPause

    const applySnapshot = (progress: number) => {
      const snap = computeWaveSnapshot(progress, currentWidth)
      basePath.setAttribute('d', formatBasePath(snap))
      trailPath.setAttribute('d', formatTrailPath(snap))
      trailPath.style.opacity = snap.glow.toFixed(3)

      gradient.setAttribute('x1', snap.tailStart.toFixed(2))
      gradient.setAttribute('x2', snap.crest.toFixed(2))

      nodeGroup.setAttribute(
        'transform',
        `translate(${snap.crest.toFixed(2)}, ${snap.top.toFixed(2)})`,
      )
      halo.style.opacity = (snap.glow * 0.2).toFixed(3)
      core.style.opacity = snap.glow.toFixed(3)
    }

    const updateWidth = (nextWidth: number) => {
      const safeWidth = Math.max(Math.round(nextWidth), 240)
      currentWidth = safeWidth
      svg.setAttribute('viewBox', `0 0 ${safeWidth} ${DIVIDER_HEIGHT}`)
      const currentProgress = isReduced
        ? 0.28
        : Math.min(1, cycleElapsed / DURATION.dividerWave)
      applySnapshot(currentProgress)
    }

    updateWidth(currentWidth)

    const tick = (now: number) => {
      if (lastTime === null) {
        lastTime = now
      }
      const dt = Math.min(0.064, Math.max(0, (now - lastTime) / 1000))
      lastTime = now
      cycleElapsed = (cycleElapsed + dt) % totalCycle
      const progress =
        cycleElapsed <= DURATION.dividerWave
          ? cycleElapsed / DURATION.dividerWave
          : 1
      applySnapshot(progress)

      if (shouldRun()) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        rafId = null
      }
    }

    const shouldRun = () => !isReduced && isInView && isPageVisible

    const syncLoop = () => {
      if (shouldRun()) {
        if (rafId === null) {
          lastTime = null
          rafId = window.requestAnimationFrame(tick)
        }
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
        lastTime = null
      }
    }

    const resizeObserver = new ResizeObserver(([entry]) => {
      if (entry) {
        updateWidth(entry.contentRect.width)
      }
    })
    resizeObserver.observe(container)

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry) {
          isInView = entry.isIntersecting
          syncLoop()
        }
      },
      { rootMargin: '32px 0px', threshold: 0.05 },
    )
    intersectionObserver.observe(container)

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden
      syncLoop()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [prefersReducedMotion])

  const initialSnap = computeWaveSnapshot(0.24, 1080)

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`w-full ${className}`.trim()}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 1080 ${DIVIDER_HEIGHT}`}
        className="block h-3 w-full overflow-visible"
        fill="none"
      >
        <defs>
          <linearGradient
            ref={gradientRef}
            id={gradientId}
            gradientUnits="userSpaceOnUse"
            x1={initialSnap.tailStart.toFixed(2)}
            x2={initialSnap.crest.toFixed(2)}
            y1={DIVIDER_BASE_Y}
            y2={DIVIDER_BASE_Y}
          >
            <stop offset="0" stopColor="#FF6A3D" stopOpacity="0" />
            <stop offset="0.58" stopColor="#FF6A3D" stopOpacity="0.45" />
            <stop offset="1" stopColor="#FF6A3D" stopOpacity="1" />
          </linearGradient>
        </defs>

        <path
          ref={basePathRef}
          d={formatBasePath(initialSnap)}
          stroke="rgba(237, 237, 234, 0.14)"
          strokeWidth={1}
        />
        <path
          ref={trailPathRef}
          d={formatTrailPath(initialSnap)}
          stroke={`url(#${gradientId})`}
          strokeWidth={1.35}
          strokeLinecap="round"
        />
        <g
          ref={nodeGroupRef}
          transform={`translate(${initialSnap.crest.toFixed(2)}, ${initialSnap.top.toFixed(2)})`}
        >
          <circle ref={haloRef} cx={0} cy={0} r={4.2} fill="#FF6A3D" />
          <circle ref={coreRef} cx={0} cy={0} r={1.65} fill="#EDEDEA" />
        </g>
      </svg>
    </div>
  )
}
