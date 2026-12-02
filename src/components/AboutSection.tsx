import { PROFILE } from '../data/profile'
import { STAGGER } from '../lib/motion'
import { Reveal, SectionDivider } from './MotionPrimitives'

export function AboutSection() {
  return (
    <section
      id="sobre"
      tabIndex={-1}
      aria-labelledby="about-heading"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-6 pb-16 outline-none sm:px-10 sm:pb-24 lg:pb-28"
    >
      <SectionDivider className="mb-14 sm:mb-20 lg:mb-24" />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-4">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#8A8A83]">
            01 / Sobre
          </p>
          <h2
            id="about-heading"
            className="mt-3 text-2xl font-medium tracking-[-0.03em] text-[#EDEDEA] sm:text-[1.75rem]"
          >
            Sobre
          </h2>
          <dl className="mt-8 space-y-2 border-t border-[var(--hairline)] pt-5 font-mono text-xs text-[#8A8A83]">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="uppercase tracking-[0.1em]">Formação</dt>
              <dd className="text-right text-[#A1A19B]">{PROFILE.education}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="uppercase tracking-[0.1em]">Base</dt>
              <dd className="text-right text-[#A1A19B]">{PROFILE.location}</dd>
            </div>
          </dl>
        </Reveal>

        <Reveal
          delay={STAGGER.section}
          className="max-w-[40rem] space-y-6 lg:col-span-8"
        >
          <p className="text-[clamp(1.25rem,2.2vw,1.6875rem)] font-normal leading-[1.46] tracking-[-0.02em] text-[#EDEDEA]">
            Desenvolvedor full-stack em Brasília, com formação em Sistemas para
            Internet pelo IFB. Gosto de entender o sistema de ponta a ponta — da
            modelagem em banco de dados à interface no navegador — e transformar
            problemas reais em código claro e fácil de manter.
          </p>

          <p className="text-base leading-[1.75] text-[#A1A19B] sm:text-[1.0625rem]">
            Projeto e entrego aplicações completas em Python, TypeScript, React
            e PostgreSQL, com atenção a contratos de API, testes automatizados,
            avaliação mensurável e revisão de código.
          </p>
        </Reveal>
      </div>
    </section>
  )
}
