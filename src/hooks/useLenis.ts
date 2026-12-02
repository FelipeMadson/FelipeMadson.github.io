import Lenis from 'lenis'
import { useEffect, useRef } from 'react'
import { DURATION, easeOutExpo } from '../lib/motion'

export function useLenis() {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const params = new URLSearchParams(window.location.search)
    let rafId: number | null = null

    const stopRaf = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    const destroyLenis = () => {
      stopRaf()
      if (lenisRef.current) {
        lenisRef.current.destroy()
        lenisRef.current = null
      }
    }

    const raf = (time: number) => {
      if (document.hidden || !lenisRef.current) {
        rafId = null
        return
      }
      lenisRef.current.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }

    const ensureRaf = () => {
      if (rafId === null && lenisRef.current && !document.hidden) {
        rafId = window.requestAnimationFrame(raf)
      }
    }

    const startLenis = () => {
      if (mediaQuery.matches || params.get('reducedMotion') === '1') {
        destroyLenis()
        return
      }

      if (lenisRef.current) {
        ensureRaf()
        return
      }

      const lenis = new Lenis({
        lerp: 0.135,
        wheelMultiplier: 1,
        smoothWheel: true,
        syncTouch: false,
      })

      lenisRef.current = lenis
      ensureRaf()
    }

    startLenis()

    const handleChange = () => {
      if (mediaQuery.matches) {
        destroyLenis()
      } else {
        startLenis()
      }
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopRaf()
      } else {
        ensureRaf()
      }
    }

    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null
      if (!anchor) return

      const href = anchor.getAttribute('href')
      if (!href || href === '#') return

      const destination = document.querySelector(href)
      if (!(destination instanceof HTMLElement)) return

      event.preventDefault()

      if (lenisRef.current) {
        ensureRaf()
        // scroll-mt-* das seções já reserva a altura do header; o Lenis lê scroll-margin-top.
        lenisRef.current.scrollTo(destination, {
          duration: DURATION.anchorScroll,
          easing: easeOutExpo,
        })
      } else {
        destination.scrollIntoView({ behavior: 'auto' })
      }

      if (window.history.pushState) {
        window.history.pushState(null, '', href)
      }

      destination.focus({ preventScroll: true })
    }

    mediaQuery.addEventListener('change', handleChange)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    document.addEventListener('click', handleAnchorClick)

    return () => {
      mediaQuery.removeEventListener('change', handleChange)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      document.removeEventListener('click', handleAnchorClick)
      destroyLenis()
    }
  }, [])

  return lenisRef
}
