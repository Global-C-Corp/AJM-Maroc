import Link from 'next/link'
import type { ReactNode } from 'react'

import { formatDateRange, isoDate } from '@/lib/format'
import { LanguageAvailability } from '@/components/ui/LanguageAvailability'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { newsPath, postPath } from '@/lib/i18n/routes'
import type { Post, Project } from '@/payload-types'

const box = 'rounded-lg bg-bg-subtle p-[22px]'
const boxTitle = 'mb-3 text-card'

/**
 * Encadré « En bref » (maquette) : faits structurés de la publication. Sur grand écran dans la
 * colonne latérale collante, sur mobile dans le flux après le chapeau. Une information absente
 * n’affiche aucune ligne ; sans aucune information, l’encadré n’est pas rendu.
 */
export function ArticleBrief({
  post,
  project,
  projectCount,
  projectHref,
  projectDocumentsHref,
  locale,
  idSuffix,
}: {
  post: Post
  project: Project | null
  /** Nombre de publications du projet (lien « Projet AJM »). */
  projectCount: number
  /** Page du projet si elle est servie dans la langue (D-06), sinon actualités filtrées. */
  projectHref?: string | null
  /** Section « Documents du projet » de la page projet (servie et avec au moins un PDF). */
  projectDocumentsHref?: string | null
  locale: Locale
  /** Suffixe d’identifiant (l’encadré est rendu deux fois : colonne et flux mobile). */
  idSuffix: string
}) {
  const t = getDictionary(locale)
  const eventDates = post.eventStart
    ? formatDateRange(post.eventStart, post.eventEnd, locale)
    : null

  const rows: Array<{ label: string; value: ReactNode } | null> = [
    post.actionType ? { label: t.article.type, value: t.actionTypes[post.actionType] } : null,
    eventDates
      ? {
          label: t.article.dates,
          value: <time dateTime={isoDate(post.eventStart)}>{eventDates}</time>,
        }
      : null,
    post.location ? { label: t.article.location, value: post.location } : null,
    project
      ? {
          label: t.article.project,
          value: (
            <>
              <Link
                href={projectHref ?? newsPath(locale, { projet: project.slug })}
                className="font-semibold text-brand-strong underline underline-offset-[3px]"
              >
                {project.name}
              </Link>
              {projectCount > 0
                ? `, ${
                    projectCount === 1
                      ? t.article.projectPostsOne
                      : format(t.article.projectPosts, { n: projectCount })
                  }`
                : null}
              {projectDocumentsHref ? (
                <Link
                  href={projectDocumentsHref}
                  className="mt-1.5 flex min-h-11 items-center gap-1.5 font-semibold text-brand-strong underline-offset-4 hover:underline"
                >
                  {format(t.documents.allProjectDocs, { name: project.name })}
                  <span aria-hidden="true" className="directional-icon inline-block">
                    →
                  </span>
                </Link>
              ) : null}
            </>
          ),
        }
      : null,
  ]
  const visible = rows.filter((row) => row !== null)
  if (!visible.length) return null
  const titleId = `brief-title-${idSuffix}`

  return (
    <section aria-labelledby={titleId} className={box}>
      <h2 id={titleId} className={boxTitle}>
        {t.article.inBrief}
      </h2>
      <dl className="grid gap-3 text-body-s">
        {visible.map((row) => (
          <div key={row.label}>
            <dt className="text-[0.8125rem] font-semibold text-fg-muted">{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** Encadré « Langues » : statut de chaque langue pour cette publication. */
export function ArticleLanguages({
  slug,
  locale,
  available,
  shownLocales,
}: {
  slug: string
  locale: Locale
  available: Locale[]
  /** Langues publiques (D5). */
  shownLocales: Locale[]
}) {
  return (
    <LanguageAvailability
      locale={locale}
      shownLocales={shownLocales}
      available={available}
      hrefFor={(code) => postPath(code, slug)}
      className={box}
    />
  )
}
