import { Breadcrumb, type Crumb } from '@/components/layout/Breadcrumb'
import { AJMIcon } from '@/components/ui/Icon'
import { MediaImage } from '@/components/ui/MediaImage'
import { toImage } from '@/lib/data/media'
import { cx } from '@/lib/cx'
import { plural } from '@/lib/documents/format'
import { formatMonth, isoDate, listSeparator } from '@/lib/format'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { projectCities, projectFamilyLabel } from '@/lib/projects/view'
import type { Project } from '@/payload-types'

/**
 * Bandeau bleu de la page projet (blocs 1 et 2 de la maquette) : fil d’Ariane, famille, nom,
 * définition en chapô, rangée de faits ; puis l’image du projet qui chevauche le bandeau.
 * Chaque fait absent est omis ; sans image, le bandeau garde sa hauteur normale.
 */
export function ProjectHero({
  project,
  crumbs,
  editions,
  documentCount = 0,
  locale,
}: {
  project: Project
  crumbs: Crumb[]
  /** Nombre d’éditions publiées (séries d’événements), sinon `null`. */
  editions: number | null
  /** Documents PDF publiés sur la page (fait « {n} documents PDF » si > 0). */
  documentCount?: number
  locale: Locale
}) {
  const t = getDictionary(locale)
  const p = t.projectPage
  const family = projectFamilyLabel(project, locale)
  const since = formatMonth(project.facts?.since, locale)
  const cities = projectCities(project)
  const image = toImage(project.image, 'large')
  const hasImage = Boolean(image && !image.isVideo)
  const definition = project.definition?.trim()
  // « Depuis {date} » : la date reste un élément <time>, quelle que soit sa place dans la phrase.
  const [sinceBefore = '', sinceAfter = ''] = p.since.split('{date}')

  const facts = [
    since
      ? {
          key: 'since',
          icon: 'blank-calendar' as const,
          content: (
            <span>
              {sinceBefore}
              <time dateTime={isoDate(project.facts?.since)?.slice(0, 7)}>{since}</time>
              {sinceAfter}
            </span>
          ),
        }
      : null,
    cities.length
      ? {
          key: 'cities',
          icon: 'location-pin-3' as const,
          content: cities.join(listSeparator(locale)),
        }
      : null,
    editions
      ? {
          key: 'editions',
          icon: 'tickets' as const,
          content: editions === 1 ? p.editionsOne : format(p.editionsCount, { n: editions }),
        }
      : null,
    documentCount > 0
      ? {
          key: 'documents',
          icon: 'text-file' as const,
          content: (
            <a href="#documents" className="text-white underline underline-offset-4">
              {plural(t.documents.count, documentCount, locale)}
            </a>
          ),
        }
      : null,
  ].filter((fact) => fact !== null)

  return (
    <>
      <header className="on-brand bg-brand text-on-brand">
        <div
          className={cx(
            'page-container pt-[clamp(24px,3vw,40px)]',
            hasImage ? 'pb-[clamp(120px,14vw,190px)]' : 'pb-[clamp(44px,5vw,72px)]',
          )}
        >
          <Breadcrumb items={crumbs} label={t.news.breadcrumb} />
          {family ? (
            <p className="mt-[clamp(28px,3.5vw,44px)]">
              <span className="inline-flex min-h-8 items-center rounded-sm bg-accent px-3 text-label font-semibold text-on-accent">
                {family}
              </span>
            </p>
          ) : null}
          <h1
            id="project-title"
            className={cx(
              'text-[clamp(2.75rem,1.6rem+4.2vw,4.75rem)] leading-[1.05] text-white',
              family ? 'mt-3.5' : 'mt-[clamp(28px,3.5vw,44px)]',
            )}
          >
            {project.name}
          </h1>
          {definition ? (
            <p
              id="definition"
              className="mt-[18px] max-w-[58ch] text-[clamp(1.1875rem,1.05rem+0.45vw,1.375rem)] leading-[1.5] font-medium"
            >
              {definition}
            </p>
          ) : project.description ? (
            <p className="mt-[18px] max-w-[58ch] text-[clamp(1.1875rem,1.05rem+0.45vw,1.375rem)] leading-[1.5] font-medium">
              {project.description}
            </p>
          ) : null}
          {facts.length ? (
            <ul className="icons-on-brand mt-6 flex flex-wrap gap-x-7 gap-y-2.5 text-base">
              {facts.map((fact) => (
                <li key={fact.key} className="inline-flex items-center gap-2">
                  <AJMIcon name={fact.icon} size={22} />
                  {fact.content}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </header>

      {hasImage && image ? (
        <figure className="page-container -mt-[clamp(96px,12vw,160px)]">
          <div className="relative aspect-[21/9] overflow-hidden rounded-lg bg-bg-subtle shadow-[0_0_0_6px_var(--color-bg)] max-[640px]:aspect-[4/3]">
            <MediaImage
              media={project.image}
              size="large"
              sizes="(min-width: 1360px) 1240px, 92vw"
              fill
              priority
            />
          </div>
          {image.caption || image.credit ? (
            <figcaption className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-label font-normal text-fg-muted">
              {image.caption ? <span>{image.caption}</span> : null}
              {image.credit ? <span className="ms-auto">{image.credit}</span> : null}
            </figcaption>
          ) : null}
        </figure>
      ) : null}
    </>
  )
}
