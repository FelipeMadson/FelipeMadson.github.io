import { useEffect, useState } from 'react'
import { PROFILE } from '../data/profile'
import { STAGGER } from '../lib/motion'
import { Reveal, SectionDivider } from './MotionPrimitives'

export function ContactSection() {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2400)
    return () => window.clearTimeout(timer)
  }, [copied])

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
    } catch {
      const input = document.createElement('input')
      input.value = PROFILE.email
      input.setAttribute('readonly', '')
      input.style.position = 'fixed'
      input.style.opacity = '0'
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
      setCopied(true)
    }
  }

  return (
    <section
      id="contato"
      tabIndex={-1}
      aria-labelledby="contact-heading"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-6 pb-16 outline-none sm:px-10 sm:pb-24 lg:pb-28"
    >
      <SectionDivider className="mb-14 sm:mb-20 lg:mb-24" />

      <Reveal>
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#8A8A83]">
          04 / Contato
        </p>
        <h2
          id="contact-heading"
          className="mt-3 max-w-[34rem] text-[clamp(1.625rem,3vw,2.375rem)] font-medium leading-[1.18] tracking-[-0.03em] text-[#EDEDEA]"
        >
          Vamos conversar sobre projetos e software.
        </h2>
      </Reveal>

      <Reveal delay={STAGGER.item}>
        <div className="mt-10 flex flex-col items-start gap-5 sm:mt-12 sm:flex-row sm:items-end sm:justify-between">
          <a
            href={`mailto:${PROFILE.email}`}
            className="inline-flex max-w-full min-h-11 items-center text-[clamp(1.15rem,4.2vw,3.35rem)] font-medium leading-[1.08] tracking-[-0.035em] text-[#EDEDEA] transition-colors duration-200 hover:text-[#FF6A3D]"
          >
            <span className="editorial-link max-w-full break-words">
              {PROFILE.email}
            </span>
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            className={`inline-flex min-h-11 min-w-[10.75rem] shrink-0 cursor-pointer items-center justify-center gap-2 border px-4 py-2 font-mono text-xs uppercase tracking-[0.12em] transition-all duration-200 active:scale-[0.98] motion-reduce:active:scale-100 ${
              copied
                ? 'border-[#FF6A3D]/70 bg-[#FF6A3D]/10 text-[#EDEDEA]'
                : 'border-[var(--hairline-strong)] bg-transparent text-[#EDEDEA] hover:border-[#FF6A3D] hover:text-[#FF6A3D]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                copied ? 'bg-[#FF6A3D]' : 'bg-[#8A8A83]'
              }`}
            />
            <span>{copied ? 'E-mail copiado' : 'Copiar e-mail'}</span>
          </button>
        </div>

        <span role="status" aria-live="polite" className="sr-only">
          {copied ? 'Endereço de e-mail copiado para a área de transferência.' : ''}
        </span>
      </Reveal>

      <Reveal delay={STAGGER.item * 2}>
        <div className="mt-12 grid grid-cols-1 border-t border-[var(--hairline)] sm:mt-14 sm:grid-cols-2">
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between border-b border-[var(--hairline)] px-4 py-6 transition-colors duration-200 hover:bg-[#151518] hover:text-[#FF6A3D] sm:border-r sm:px-6"
          >
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#8A8A83]">
                LinkedIn
              </p>
              <p className="mt-1 text-base font-medium tracking-[-0.015em] text-[#EDEDEA] transition-colors group-hover:text-[#FF6A3D]">
                /in/felipe-madison
              </p>
            </div>
            <span
              aria-hidden="true"
              className="text-lg text-[#A1A19B] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF6A3D]"
            >
              ↗
            </span>
          </a>

          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between border-b border-[var(--hairline)] px-4 py-6 transition-colors duration-200 hover:bg-[#151518] hover:text-[#FF6A3D] sm:px-6"
          >
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#8A8A83]">
                GitHub
              </p>
              <p className="mt-1 text-base font-medium tracking-[-0.015em] text-[#EDEDEA] transition-colors group-hover:text-[#FF6A3D]">
                @FelipeMadson
              </p>
            </div>
            <span
              aria-hidden="true"
              className="text-lg text-[#A1A19B] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF6A3D]"
            >
              ↗
            </span>
          </a>
        </div>
      </Reveal>
    </section>
  )
}
