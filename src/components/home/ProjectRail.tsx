import type { ProjectSummary } from '@/lib/data/queries'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { homeSections } from '@/lib/i18n/routes'

import { ProjectCard } from './ProjectCard'
import { RailControls } from './RailControls'

export function ProjectRail({ projects, locale }: { projects: ProjectSummary[]; locale: Locale }) {
  if (!projects.length) return null
  const t = getDictionary(locale)
  return (
    <section
      id={homeSections.projects}
      aria-labelledby="projects-title"
      className="bg-bg-muted section-pad"
    >
      <div className="page-container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="projects-title" className="text-h2 text-deep">
              {t.projects.heading}
            </h2>
            <p className="mt-2 text-body-s text-fg-muted">
              {format(t.projects.count, { n: projects.length })}
            </p>
          </div>
          <RailControls
            targetId="project-rail"
            labels={{ previous: t.projects.previous, next: t.projects.next }}
          />
        </div>
      </div>
      <div
        id="project-rail"
        role="region"
        aria-label={t.projects.heading}
        tabIndex={0}
        className="mt-8 flex snap-x snap-mandatory scroll-px-[max(1rem,calc((100vw-var(--container-page))/2+2rem))] scrollbar-thin gap-5 overflow-x-auto px-[max(1rem,calc((100vw-var(--container-page))/2+2rem))] pt-1 pb-6 focus-visible:outline-offset-[-3px]"
      >
        <ul className="contents">
          {projects.map((project, index) => (
            <li key={project.id} className="w-[min(20rem,82vw)] shrink-0 snap-start">
              <ProjectCard project={project} locale={locale} index={index} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
