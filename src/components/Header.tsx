import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { NAV_ITEMS, PROFILE } from '../data/profile'
import { DURATION, EASE_OUT_EXPO } from '../lib/motion'

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLElement>(null)
  const scrolledRef = useRef(false)
  const activeSectionRef = useRef('')
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    let ticking = false

    const updateScrollState = () => {
      ticking = false
      const y = window.scrollY
      const nextScrolled = y > 48
      if (nextScrolled !== scrolledRef.current) {
        scrolledRef.current = nextScrolled
        setScrolled(nextScrolled)
      }
      if (y < 160 && activeSectionRef.current !== '') {
        activeSectionRef.current = ''
        setActiveSection('')
      }
    }

    const onScroll = () => {
      if (!ticking) {
        ticking = true
        window.requestAnimationFrame(updateScrollState)
      }
    }

    updateScrollState()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id)
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 160) return
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        const topId = visible[0]?.target.id
        if (topId && topId !== activeSectionRef.current) {
          activeSectionRef.current = topId
          setActiveSection(topId)
        }
      },
      {
        rootMargin: '-28% 0px -54% 0px',
        threshold: [0.1, 0.35, 0.6],
      },
    )

    for (const el of elements) {
      observer.observe(el)
    }

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (menuButtonRef.current?.contains(target)) return
      if (menuRef.current?.contains(target)) return
      setMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [menuOpen])

  const showSurface = scrolled || menuOpen

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 border-b border-[var(--hairline)] bg-[#0A0A0B]/92 backdrop-blur-md transition-opacity duration-300 ${
          showSurface ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-6 sm:h-[4.5rem] sm:px-10">
        <a
          href="#topo"
          className="inline-flex min-h-11 items-center text-sm font-medium tracking-[-0.02em] text-[#EDEDEA] transition-colors hover:text-white"
          onClick={() => setMenuOpen(false)}
        >
          <span>{PROFILE.shortName}</span>
        </a>

        <nav aria-label="Navegação principal" className="hidden sm:block">
          <ul className="flex items-center gap-8">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    className={`inline-flex min-h-11 items-center text-[0.8125rem] tracking-[-0.01em] transition-colors duration-200 ${
                      isActive
                        ? 'text-[#EDEDEA]'
                        : 'text-[#A1A19B] hover:text-[#EDEDEA]'
                    }`}
                  >
                    <span
                      className={`editorial-link ${
                        isActive ? 'editorial-link-active' : ''
                      }`.trim()}
                    >
                      {item.label}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <button
          ref={menuButtonRef}
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex min-h-11 items-center gap-2 px-2 font-mono text-xs uppercase tracking-[0.12em] text-[#EDEDEA] sm:hidden"
        >
          <span>{menuOpen ? 'Fechar' : 'Menu'}</span>
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            ref={menuRef}
            id="mobile-nav"
            aria-label="Navegação móvel"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: DURATION.fast, ease: EASE_OUT_EXPO }}
            className="border-t border-[var(--hairline)] bg-[#0A0A0B] px-6 py-4 sm:hidden"
          >
            <ul className="flex flex-col divide-y divide-[var(--hairline)]">
              {NAV_ITEMS.map((item, idx) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => {
                      setMenuOpen(false)
                      menuButtonRef.current?.focus()
                    }}
                    className="flex min-h-12 items-center justify-between py-3 text-base tracking-[-0.015em] text-[#EDEDEA] transition-colors hover:text-[#FF6A3D]"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-xs text-[#8A8A83]">
                      0{idx + 1}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
