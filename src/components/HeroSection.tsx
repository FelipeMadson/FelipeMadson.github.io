import { useReducedMotion } from 'motion/react'
import { PROFILE } from '../data/profile'
import { HERO_BEAT } from '../lib/motion'
import HeroAnimation from './hero/HeroAnimation'
import { LineReveal, Reveal } from './MotionPrimitives'

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion()

  return (
    <section
      id="topo"
      tabIndex={-1}
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden outline-none"
    >
      {/* Camada de animação de fundo entregue pelo Motion Designer */}
      <HeroAnimation />

      {/* Costura suave com a superfície da próxima seção */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#0A0A0B]"
      />

      {/* Espaçador para o cabeçalho fixo */}
      <div className="h-16 sm:h-[4.5rem]" aria-hidden="true" />

      {/* Conteúdo principal alinhado à esquerda (zona de leitura do canvas) */}
      <div className="relative z-10 mx-auto w-full max-w-[1160px] px-6 py-6 sm:px-10 sm:py-10">
        <div className="max-w-[44rem]">
          <Reveal immediate delay={HERO_BEAT.badge} y={8}>
            <p className="mb-5 inline-flex items-center gap-2.5 font-mono text-[0.75rem] uppercase tracking-[0.14em] text-[#A1A19B]">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#FF6A3D]"
              />
              <span>
                {PROFILE.location} · {PROFILE.focus}
              </span>
            </p>
          </Reveal>

          <h1
            id="hero-heading"
            className="text-[clamp(3.1rem,8.4vw,6.75rem)] font-medium leading-[0.94] tracking-[-0.045em] text-[#EDEDEA]"
          >
            <LineReveal delay={HERO_BEAT.titleLine1}>Felipe </LineReveal>
            <LineReveal delay={HERO_BEAT.titleLine2}>Madison</LineReveal>
          </h1>

          <Reveal immediate delay={HERO_BEAT.subtitle} y={12}>
            <p className="mt-6 max-w-[36rem] text-[clamp(1.03125rem,1.55vw,1.25rem)] font-normal leading-[1.52] tracking-[-0.015em] text-[#C8C8C2]">
              Desenvolvimento full-stack e IA aplicada — do banco de dados à
              interface, com Python, TypeScript, Node.js e SQL.
            </p>
          </Reveal>

          <Reveal immediate delay={HERO_BEAT.actions} y={10}>
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
              <a
                href="#contato"
                className="group inline-flex min-h-11 items-center text-[0.9375rem] font-medium tracking-[-0.01em] text-[#EDEDEA] transition-colors duration-200 hover:text-[#FF6A3D]"
              >
                <span className="inline-flex items-center gap-2.5 border-b border-[#FF6A3D] pb-0.5">
                  <span>Entrar em contato</span>
                  <span
                    aria-hidden="true"
                    className="inline-block text-[#FF6A3D] transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    ↗
                  </span>
                </span>
              </a>

              <a
                href="#projetos"
                className="inline-flex min-h-11 items-center text-[0.9375rem] tracking-[-0.01em] text-[#A1A19B] transition-colors duration-200 hover:text-[#EDEDEA]"
              >
                <span className="editorial-link gap-2">
                  <span>Ver projetos</span>
                  <span aria-hidden="true" className="text-xs">
                    ↓
                  </span>
                </span>
              </a>

              <span
                aria-hidden="true"
                className="hidden h-4 w-px bg-[var(--hairline-strong)] sm:inline-block"
              />

              <div className="flex items-center gap-5">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-[0.12em] text-[#8A8A83] transition-colors duration-200 hover:text-[#EDEDEA]"
                >
                  <span className="editorial-link gap-1">
                    <span>GitHub</span>
                    <span aria-hidden="true">↗</span>
                  </span>
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-[0.12em] text-[#8A8A83] transition-colors duration-200 hover:text-[#EDEDEA]"
                >
                  <span className="editorial-link gap-1">
                    <span>LinkedIn</span>
                    <span aria-hidden="true">↗</span>
                  </span>
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Base da dobra com metadados mínimos e indicador de rolagem */}
      <div className="relative z-10 mx-auto w-full max-w-[1160px] px-6 pb-6 sm:px-10 sm:pb-8">
        <Reveal immediate delay={HERO_BEAT.footer} y={8}>
          <div className="flex items-center justify-between border-t border-[var(--hairline)] pt-4">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-[#8A8A83]">
              {PROFILE.education}
            </p>

            <a
              href="#sobre"
              className="group inline-flex min-h-11 items-center gap-2.5 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-[#A1A19B] transition-colors hover:text-[#EDEDEA]"
            >
              <span>Rolar</span>
              <span
                aria-hidden="true"
                className="relative flex h-5 w-3 items-start justify-center overflow-hidden"
              >
                <span
                  className={`h-3 w-px bg-[#FF6A3D] ${
                    prefersReducedMotion ? '' : 'scroll-indicator-bar'
                  }`.trim()}
                />
              </span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
