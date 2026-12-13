import Link from 'next/link'

import { zelligeAt } from '@/components/brand/ZelligeDefs'
import { ZelligePanel } from '@/components/brand/ZelligePanel'
import { AJMIcon, isIconName } from '@/components/ui/Icon'
import { MediaImage } from '@/components/ui/MediaImage'
import type { ProjectSummary } from '@/lib/data/queries'
import { cx } from '@/lib/cx'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { newsPath } from '@/lib/i18n/routes'

/** Fenêtre en arc garnie de zellige, logo (ou icône en attendant les logos) dans un médaillon. */
export function ProjectWindow({
  project,
  index,
  className,
}: {
  project: Pick<ProjectSummary, 'logo' | 'icon'>
  index: number
  className?: string
}) {
  return (
    <div
      className={cx(
        'relative aspect-[5/4] overflow-hidden rounded-t-[50%_62.5%] border-[7px] border-surface shadow-[0_0_0_1px_var(--color-blue-ribbon-200)] transition-transform duration-250',
        className,
      )}
    >
      <ZelligePanel zellige={zelligeAt(index)} />
      <span className="absolute inset-0 m-auto grid size-22 place-items-center overflow-hidden rounded-full bg-white shadow-[0_0_0_4px_var(--color-accent)]">
        {project.logo ? (
          <MediaImage
            media={project.logo}
            size="thumbnail"
            sizes="64px"
            className="size-16 object-contain"
            alt=""
          />
        ) : isIconName(project.icon) ? (
          <AJMIcon name={project.icon} size={50} />
        ) : null}
      </span>
    </div>
  )
}

/**
 * Carte projet. Toute la carte mène à la page du projet (D-06, §5.3) ; si cette page n’est pas
 * servie dans la langue, aux actualités filtrées (au moins une publication), sinon elle n’est pas
 * un lien (« Pas encore de publication »).
 */
export function ProjectCard({
  project,
  locale,
  index,
  total,
  count,
  pageHref,
}: {
  project: ProjectSummary
  locale: Locale
  index: number
  total: number
  count: number
  /** Page projet servie dans la langue (D-06), sinon `null` : repli sur les actualités filtrées. */
  pageHref?: string | null
}) {
  const t = getDictionary(locale)
  const body = (
    <>
      <ProjectWindow project={project} index={index} className="group-hover:-translate-y-1" />
      <span className="text-[0.8125rem] font-semibold text-fg-muted">
        {format(t.projects.position, { n: index + 1, total })}
      </span>
      <h3 className="text-card group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
        {project.name}
      </h3>
      <p className="text-body-s text-fg-muted">{project.description}</p>
      {pageHref ? (
        <span className="mt-auto pt-1 text-body-s font-semibold text-brand-strong">
          {t.projectPage.discover}{' '}
          <span aria-hidden="true" className="directional-icon inline-block">
            →
          </span>
        </span>
      ) : count > 0 ? (
        <span className="mt-auto pt-1 text-body-s font-semibold text-brand-strong">
          {count === 1 ? t.projects.seeOne : format(t.projects.seeCount, { n: count })}{' '}
          <span aria-hidden="true" className="directional-icon inline-block">
            →
          </span>
        </span>
      ) : (
        <span className="mt-auto pt-1 text-label text-fg-muted">{t.projects.none}</span>
      )}
    </>
  )
  const classes =
    'flex w-full flex-col gap-2.5 rounded-lg border border-border bg-surface px-3 pt-3 pb-[18px]'
  if (pageHref) {
    return (
      <Link href={pageHref} className={cx(classes, 'group')}>
        {body}
      </Link>
    )
  }
  if (count === 0) return <article className={classes}>{body}</article>
  return (
    <Link href={newsPath(locale, { projet: project.slug })} className={cx(classes, 'group')}>
      {body}
    </Link>
  )
}
