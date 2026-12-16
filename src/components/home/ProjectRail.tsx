import type { NewsStats, ProjectSummary } from '@/lib/data/queries'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { homeSections } from '@/lib/i18n/routes'

import { ProjectCard } from './ProjectCard'
import { RailControls } from './RailControls'

/** « Les 11 projets d’AJM » : rail horizontal de fenêtres en arc (maquette). */
export function ProjectRail({
  projects,
  stats,
  locale,
  pageHrefs = {},
}: {
  projects: ProjectSummary[]
  stats: NewsStats
  locale: Locale
  /** Id du projet → chemin de sa page, pour les projets servis dans la langue. */
  pageHrefs?: Record<number, string>
}) {
  if (!projects.length) return null
  const t = getDictionary(locale)
  return (
    <section
      id={homeSections.projects}
      aria-labelledby="projects-title"
      className="bg-bg-subtle section-pad"
    >
      <div className="page-container">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <h2 id="projects-title" className="text-section">
              {format(t.projects.heading, { n: projects.length })}
            </h2>
            <p className="mt-3 max-w-[56ch] text-fg-muted">
              {format(t.projects.intro, { n: projects.length })}
            </p>
          </div>
          <RailControls
            targetId="project-rail"
            labels={{ previous: t.projects.previous, next: t.projects.next }}
          />
        </div>
        <ul
          id="project-rail"
          aria-label={t.projects.railLabel}
          tabIndex={0}
          className="mt-8 grid snap-x snap-mandatory scroll-px-0.5 scrollbar-thin auto-cols-[clamp(250px,23%,300px)] grid-flow-col gap-5 overflow-x-auto px-0.5 pt-1 pb-4"
        >
          {projects.map((project, index) => (
            <li key={project.id} className="flex snap-start">
              <ProjectCard
                project={project}
                locale={locale}
                index={index}
                total={projects.length}
                count={stats.byProject[project.id] ?? 0}
                pageHref={pageHrefs[project.id] ?? null}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
