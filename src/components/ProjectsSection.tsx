import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'
import {
  PROFILE,
  PROJECT_CATEGORIES,
  type PortfolioProject,
  type ProjectCategory,
} from '../data/profile'
import { DURATION, EASE_OUT_EXPO, STAGGER } from '../lib/motion'
import { Reveal, SectionDivider } from './MotionPrimitives'

function formatProjectCount(count: number): string {
  if (count === 0) return 'Vazia'
  return count === 1 ? '1 projeto' : `${count} projetos`
}

function FolderIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinejoin="round"
    >
      {open ? (
        <>
          <path d="M3 7.5V18a1 1 0 0 0 1 1h14.2" />
          <path d="M3 7.5V6a1 1 0 0 1 1-1h4.6l2 2.2H17a1 1 0 0 1 1 1V10" />
          <path d="M5.6 10h15a.8.8 0 0 1 .76 1.05l-2.4 7.3a1 1 0 0 1-.95.65H3.4" />
        </>
      ) : (
        <>
          <path d="M3 6a1 1 0 0 1 1-1h4.6l2 2.2H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6Z" />
          <path d="M3 9.5h18" />
        </>
      )}
    </svg>
  )
}

function StatusBadge({ status }: { status: PortfolioProject['status'] }) {
  const isPublished = status === 'publicado'
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-2 border px-2.5 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.12em] ${
        isPublished
          ? 'border-[#FF6A3D]/40 bg-[#FF6A3D]/10 text-[#EDEDEA]'
          : 'border-[var(--hairline)] bg-[#0A0A0B]/70 text-[#A1A19B]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          isPublished ? 'bg-[#FF6A3D]' : 'border border-[#A1A19B]'
        }`}
      />
      <span>{isPublished ? 'Publicado' : 'Em desenvolvimento'}</span>
    </span>
  )
}

function StackList({ label, items }: { label: string; items: readonly string[] }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-2">
      {items.map((tech) => (
        <li
          key={tech}
          className="inline-flex items-center border border-[var(--hairline)] bg-[#0A0A0B]/60 px-2.5 py-0.5 font-mono text-[0.6875rem] tracking-[0.04em] text-[#A1A19B]"
        >
          {tech}
        </li>
      ))}
    </ul>
  )
}

function ProjectLinks({ project }: { project: PortfolioProject }) {
  const links = project.links
  if (project.status !== 'publicado' || !links) return null
  if (!links.live && !links.repo && !links.caseStudy) return null

  const secondary = [
    links.repo ? { href: links.repo, label: 'Código' } : null,
    links.caseStudy ? { href: links.caseStudy, label: 'Estudo de caso' } : null,
  ].filter((link) => link !== null)

  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
      {links.live && (
        <a
          href={links.live}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-[0.12em] text-[#EDEDEA] transition-colors hover:text-[#FF6A3D]"
        >
          <span className="inline-flex items-center gap-1.5 border-b border-[#FF6A3D] pb-0.5">
            <span>Demo</span>
            <span
              aria-hidden="true"
              className="inline-block text-[#FF6A3D] transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          </span>
          <span className="sr-only"> de {project.title} (abre em nova aba)</span>
        </a>
      )}
      {secondary.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center font-mono text-xs uppercase tracking-[0.12em] text-[#A1A19B] transition-colors hover:text-[#EDEDEA]"
        >
          <span className="editorial-link gap-1.5">
            <span>{link.label}</span>
            <span aria-hidden="true">↗</span>
          </span>
          <span className="sr-only"> de {project.title} (abre em nova aba)</span>
        </a>
      ))}
    </div>
  )
}

function ProjectEntry({ project }: { project: PortfolioProject }) {
  const hasImage = project.status === 'publicado' && Boolean(project.image)

  return (
    <article
      aria-labelledby={`project-${project.id}-title`}
      className="border border-[var(--hairline)] bg-[#0A0A0B]/55 px-5 py-5 sm:px-6"
    >
      <div
        className={
          hasImage
            ? 'grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8'
            : ''
        }
      >
        <div className={hasImage ? 'lg:col-span-7' : ''}>
          <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h4
              id={`project-${project.id}-title`}
              className="text-[1.0625rem] font-medium tracking-[-0.02em] text-[#EDEDEA] sm:text-lg"
            >
              {project.title}
            </h4>
            <StatusBadge status={project.status} />
          </div>

          <p className="mt-2.5 max-w-[40rem] text-sm leading-[1.65] text-[#A1A19B]">
            {project.summary}
          </p>

          {project.outcome && (
            <p className="mt-3 max-w-[40rem] border-l border-[#FF6A3D]/60 pl-3 text-sm leading-[1.6] text-[#C8C8C2]">
              {project.outcome}
            </p>
          )}

          <div className="mt-4">
            <StackList
              label={`Tecnologias de ${project.title}`}
              items={project.stack}
            />
          </div>

          <ProjectLinks project={project} />
        </div>

        {hasImage && project.image && (
          <div className="lg:col-span-5">
            <img
              src={project.image.src}
              alt={project.image.alt}
              width={project.image.width ?? 800}
              height={project.image.height ?? 500}
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full border border-[var(--hairline)] object-cover"
            />
          </div>
        )}
      </div>
    </article>
  )
}

function CategoryFolder({ category }: { category: ProjectCategory }) {
  const [isOpen, setIsOpen] = useState(false)
  const prefersReducedMotion = useReducedMotion()
  const baseId = useId()
  const buttonId = `${baseId}-toggle`
  const panelId = `${baseId}-panel`
  const count = category.projects.length

  return (
    <div className="folder relative pt-[26px]">
      {/* Aba da pasta */}
      <span
        aria-hidden="true"
        className={`folder-tab absolute left-0 top-0 z-10 inline-flex h-[27px] items-center gap-2 border border-b-0 px-3 font-mono text-[0.6875rem] uppercase tracking-[0.12em] ${
          isOpen
            ? 'border-[var(--hairline-strong)] bg-[#151518] text-[#EDEDEA]'
            : 'border-[var(--hairline)] bg-[#111113] text-[#8A8A83]'
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
            isOpen ? 'bg-[#FF6A3D]' : 'bg-[#8A8A83]/50'
          }`}
        />
        Pasta {category.index}
      </span>

      <article
        aria-labelledby={buttonId}
        data-open={isOpen}
        className="project-card folder-card border border-[var(--hairline)] bg-[#111113]/55"
      >
        <span aria-hidden="true" className="fiducial-corner fiducial-tr" />
        <span aria-hidden="true" className="fiducial-corner fiducial-bl" />
        <span aria-hidden="true" className="fiducial-corner fiducial-br" />

        <div className="relative px-6 py-6 sm:px-8 sm:py-7">
          <div className="flex items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4">
            <span className="flex items-center gap-3 text-[#8A8A83]">
              <span
                className={`transition-colors duration-300 ${
                  isOpen ? 'text-[#FF6A3D]' : ''
                }`}
              >
                <FolderIcon open={isOpen} />
              </span>
              <span className="font-mono text-xs tracking-[0.12em]">
                {category.index}
              </span>
            </span>

            <span className="flex items-center gap-3">
              <span className="border border-[var(--hairline)] bg-[#0A0A0B]/70 px-2.5 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-[#A1A19B]">
                {formatProjectCount(count)}
              </span>
              <span
                aria-hidden="true"
                className={`folder-chevron inline-flex h-7 w-7 items-center justify-center border border-[var(--hairline)] text-[#A1A19B] ${
                  isOpen ? 'text-[#EDEDEA]' : ''
                }`}
              >
                <svg
                  viewBox="0 0 12 12"
                  className={`folder-chevron-icon h-3 w-3 ${isOpen ? 'rotate-45' : ''}`}
                  fill="none"
                >
                  <path
                    d="M6 1.5v9M1.5 6h9"
                    stroke="currentColor"
                    strokeWidth={1.3}
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </span>
          </div>

          <h3 className="mt-5 text-[clamp(1.1875rem,2vw,1.5rem)] font-medium tracking-[-0.025em] text-[#EDEDEA]">
            <button
              id={buttonId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setIsOpen((open) => !open)}
              className="folder-toggle text-left after:absolute after:inset-0 after:cursor-pointer after:content-['']"
            >
              {category.title}
              <span className="sr-only">
                {`, ${formatProjectCount(count).toLowerCase()}. ${
                  isOpen ? 'Fechar pasta' : 'Abrir pasta'
                }`}
              </span>
            </button>
          </h3>

          <p className="mt-2.5 max-w-[38rem] text-sm leading-[1.65] text-[#A1A19B] sm:text-[0.9375rem]">
            {category.summary}
          </p>

          <div className="mt-4">
            <StackList
              label={`Tecnologias da frente ${category.title}`}
              items={category.stack}
            />
          </div>
        </div>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              key="panel"
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={
                prefersReducedMotion
                  ? { height: 0, opacity: 0, transition: { duration: 0 } }
                  : { height: 0, opacity: 0 }
              }
              transition={{ duration: DURATION.base + 0.1, ease: EASE_OUT_EXPO }}
              className="overflow-hidden"
            >
              <div className="border-t border-[var(--hairline)] px-6 pb-6 pt-5 sm:px-8 sm:pb-7">
                {count > 0 ? (
                  <ul
                    aria-label={`Projetos de ${category.title}`}
                    className="space-y-3"
                  >
                    {category.projects.map((project, idx) => (
                      <motion.li
                        key={project.id}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: DURATION.base,
                          delay: 0.06 + idx * STAGGER.item,
                          ease: EASE_OUT_EXPO,
                        }}
                      >
                        <ProjectEntry project={project} />
                      </motion.li>
                    ))}
                  </ul>
                ) : (
                  <p className="border border-dashed border-[var(--hairline-strong)] px-5 py-6 text-sm leading-[1.6] text-[#8A8A83]">
                    Pasta vazia por enquanto. O primeiro projeto desta frente
                    entra aqui assim que começar a ser construído.
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </article>
    </div>
  )
}

export function ProjectsSection() {
  return (
    <section
      id="projetos"
      tabIndex={-1}
      aria-labelledby="projects-heading"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-6 pb-16 outline-none sm:px-10 sm:pb-24 lg:pb-28"
    >
      <SectionDivider className="mb-14 sm:mb-20 lg:mb-24" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
        <Reveal className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#8A8A83]">
            02 / Projetos
          </p>
          <h2
            id="projects-heading"
            className="mt-3 text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.06] tracking-[-0.035em] text-[#EDEDEA]"
          >
            Projetos selecionados
          </h2>
        </Reveal>

        <Reveal delay={STAGGER.section} className="lg:col-span-7">
          <p className="max-w-[34rem] text-[0.9375rem] leading-[1.68] text-[#A1A19B]">
            Os projetos estão organizados em três frentes. Abra uma pasta para
            ver os sistemas daquela categoria, com código, decisões e
            resultado.
          </p>
        </Reveal>
      </div>

      <ol aria-label="Pastas de projetos" className="mt-12 space-y-6 sm:mt-14">
        {PROJECT_CATEGORIES.map((category, idx) => (
          <li key={category.id}>
            <Reveal delay={idx * STAGGER.item}>
              <CategoryFolder category={category} />
            </Reveal>
          </li>
        ))}
      </ol>

      <Reveal delay={STAGGER.item * 2}>
        <div className="mt-8 flex flex-col gap-2 text-sm text-[#A1A19B] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Código-fonte completo, decisões técnicas e histórico de commits ficam abertos no GitHub.
          </p>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-11 w-fit items-center font-mono text-xs uppercase tracking-[0.12em] text-[#EDEDEA] transition-colors hover:text-[#FF6A3D]"
          >
            <span className="editorial-link gap-1.5">
              <span>Acompanhe no GitHub</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                ↗
              </span>
            </span>
          </a>
        </div>
      </Reveal>
    </section>
  )
}
