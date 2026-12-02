export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const
export const EASE_IN_OUT_SINE = [0.37, 0, 0.63, 1] as const

export function easeOutExpo(t: number): number {
  const clamped = Math.max(0, Math.min(1, t))
  return clamped === 1 ? 1 : 1 - Math.pow(2, -10 * clamped)
}

export const DURATION = {
  micro: 0.18,
  fast: 0.24,
  base: 0.32,
  reveal: 0.58,
  heroLine: 0.78,
  heroIntro: 1.4,
  anchorScroll: 0.9,
  dividerWave: 5.2,
  dividerPause: 1.4,
} as const

export const STAGGER = {
  tight: 0.05,
  item: 0.06,
  column: 0.07,
  section: 0.08,
} as const

export const HERO_BEAT = {
  badge: 0.04,
  titleLine1: 0.1,
  titleLine2: 0.18,
  subtitle: 0.28,
  actions: 0.38,
  footer: 0.48,
} as const

export const SCROLL_SPRING = {
  stiffness: 220,
  damping: 34,
  mass: 0.4,
  restDelta: 0.001,
} as const

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.12,
  margin: '0px 0px -48px 0px',
} as const
