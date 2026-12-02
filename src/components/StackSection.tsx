import { STACK_AREAS, WORK_PRINCIPLES } from '../data/profile'
import { STAGGER } from '../lib/motion'
import { Reveal, SectionDivider } from './MotionPrimitives'

export function StackSection() {
  return (
    <section
      id="stack"
      tabIndex={-1}
      aria-labelledby="stack-heading"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-6 pb-16 outline-none sm:px-10 sm:pb-24 lg:pb-28"
    >
      <SectionDivider className="mb-14 sm:mb-20 lg:mb-24" />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-4">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#8A8A83]">
            03 / Stack &amp; Prática
          </p>
          <h2
            id="stack-heading"
            className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.1] tracking-[-0.03em] text-[#EDEDEA]"
          >
            Base técnica e forma de trabalhar
          </h2>
          <p className="mt-4 max-w-[24rem] text-sm leading-[1.68] text-[#A1A19B]">
            Um conjunto enxuto de ferramentas que estudo e aplico no dia a dia —
            escolhidas por clareza, tipagem e produtividade real.
          </p>
        </Reveal>

        <div className="lg:col-span-8">
          <div className="border-t border-[var(--hairline)]">
            {STACK_AREAS.map((item, idx) => (
              <Reveal key={item.index} delay={idx * STAGGER.item}>
                <div className="grid grid-cols-1 gap-3 border-b border-[var(--hairline)] py-7 sm:grid-cols-12 sm:gap-6">
                  <div className="flex items-baseline gap-3 sm:col-span-4">
                    <span className="font-mono text-xs text-[#8A8A83]">
                      {item.index}
                    </span>
                    <h3 className="text-base font-medium tracking-[-0.015em] text-[#EDEDEA]">
                      {item.area}
                    </h3>
                  </div>

                  <div className="space-y-1.5 sm:col-span-8">
                    <p className="text-[0.9375rem] font-medium tracking-[-0.01em] text-[#EDEDEA]">
                      {item.tools}
                    </p>
                    <p className="text-sm leading-[1.65] text-[#A1A19B]">
                      {item.focus}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      {/* Como trabalho */}
      <div className="mt-16 border-t border-[var(--hairline)] pt-10 sm:mt-20 sm:pt-12">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#8A8A83]">
            Como trabalho
          </p>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {WORK_PRINCIPLES.map((principle, idx) => (
            <Reveal key={principle.numeral} delay={idx * STAGGER.column}>
              <div className="border-t border-[var(--hairline)] pt-5">
                <span className="font-mono text-xs tracking-[0.12em] text-[#FF6A3D]">
                  {principle.numeral}
                </span>
                <h3 className="mt-3 text-base font-medium tracking-[-0.015em] text-[#EDEDEA]">
                  {principle.title}
                </h3>
                <p className="mt-2.5 text-sm leading-[1.7] text-[#A1A19B]">
                  {principle.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
