import Link from 'next/link'

import { Glyph } from '@/components/ui/Glyph'
import { AJMIcon, isIconName } from '@/components/ui/Icon'
import { MediaImage } from '@/components/ui/MediaImage'
import type { ProjectSummary } from '@/lib/data/queries'
import { getDictionary, type Locale } from '@/lib/i18n'
import { newsPath } from '@/lib/i18n/routes'

export function ProjectCard({
  project,
  locale,
  index,
}: {
  project: ProjectSummary
  locale: Locale
  index: number
}) {
  const t = getDictionary(locale)
  const headingId = `project-${project.slug}`
  return (
    <article
      aria-labelledby={headingId}
      className="group relative flex h-full flex-col rounded-lg border border-border bg-surface p-6 shadow-card transition-shadow hover:shadow-raised"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex size-16 items-center justify-center overflow-hidden rounded-md bg-bg-subtle">
          {project.logo ? (
            <MediaImage
              media={project.logo}
              size="thumbnail"
              sizes="64px"
              className="size-14 object-contain"
              alt=""
            />
          ) : isIconName(project.icon) ? (
            <AJMIcon name={project.icon} size={36} />
          ) : null}
        </span>
        <span aria-hidden="true" className="font-heading text-h3 text-blue-ribbon-200" dir="ltr">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <h3 id={headingId} className="mt-5 text-h3 text-deep">
        {project.name}
      </h3>
      <p className="mt-3 line-clamp-5 text-body-s text-fg-muted">{project.description}</p>
      <Link
        href={newsPath(locale, { projet: project.slug })}
        className="mt-auto inline-flex items-center gap-1.5 pt-5 text-label font-semibold text-brand after:absolute after:inset-0 after:rounded-lg hover:text-brand-hover"
      >
        {t.projects.seeNews}
        <span className="visually-hidden"> — {project.name}</span>
        <Glyph
          name="arrow-right"
          size={16}
          className="transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
        />
      </Link>
    </article>
  )
}
