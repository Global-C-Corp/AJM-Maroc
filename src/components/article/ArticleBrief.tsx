import Link from 'next/link'
import type { ReactNode } from 'react'

import { AJMIcon, type IconName } from '@/components/ui/Icon'
import { formatDate, formatDateRange, isoDate } from '@/lib/format'
import { getDictionary, localeMeta, type Locale } from '@/lib/i18n'
import { newsPath, postPath } from '@/lib/i18n/routes'
import type { Post, Project } from '@/payload-types'

type Props = {
  post: Post
  project: Project | null
  locale: Locale
  available: Locale[]
  className?: string
}

/**
 * Panneau « En bref » : faits structurés de la publication (aside sticky sur desktop,
 * dans le flux sur mobile). Une information absente n’affiche aucune ligne.
 */
export function ArticleBrief({ post, project, locale, available, className }: Props) {
  const t = getDictionary(locale)
  const eventDates = post.eventStart
    ? formatDateRange(post.eventStart, post.eventEnd, locale)
    : null
  const published = formatDate(post.publishedAt, locale)
  const updated = formatDate(post.updatedAt, locale)

  const rows: Array<{ icon: IconName; label: string; value: ReactNode } | null> = [
    project
      ? {
          icon: 'pictures-folder-memories',
          label: t.article.project,
          value: (
            <Link
              href={newsPath(locale, { projet: project.slug })}
              className="font-medium text-brand-strong underline-offset-4 hover:underline"
            >
              {project.name}
            </Link>
          ),
        }
      : null,
    post.actionType
      ? { icon: 'information-circle', label: t.article.type, value: t.actionTypes[post.actionType] }
      : null,
    eventDates
      ? {
          icon: 'calendar-mark',
          label: t.article.dates,
          value: <time dateTime={isoDate(post.eventStart)}>{eventDates}</time>,
        }
      : null,
    post.location
      ? { icon: 'location-pin-3', label: t.article.location, value: post.location }
      : null,
    published
      ? {
          icon: 'news-paper',
          label: t.article.published,
          value: <time dateTime={isoDate(post.publishedAt)}>{published}</time>,
        }
      : null,
    updated && updated !== published
      ? {
          icon: 'check-square',
          label: t.article.updated,
          value: <time dateTime={isoDate(post.updatedAt)}>{updated}</time>,
        }
      : null,
    available.length > 1
      ? {
          icon: 'dictionary-language-book',
          label: t.article.languages,
          value: (
            <ul className="flex flex-wrap gap-x-3 gap-y-1">
              {available.map((code) => (
                <li key={code}>
                  {code === locale ? (
                    <span lang={code} aria-current="true" className="font-semibold">
                      {localeMeta[code].nativeName}
                    </span>
                  ) : (
                    <Link
                      href={postPath(code, post.slug)}
                      hrefLang={localeMeta[code].hreflang}
                      lang={code}
                      className="text-brand-strong underline-offset-4 hover:underline"
                    >
                      {localeMeta[code].nativeName}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          ),
        }
      : null,
  ]
  const visible = rows.filter((row) => row !== null)
  if (!visible.length) return null

  return (
    <aside aria-labelledby="brief-title" className={className}>
      <div className="rounded-lg border border-border bg-bg-muted p-6 lg:sticky lg:top-24">
        <h2 id="brief-title" className="font-heading text-h3 text-deep">
          {t.article.inBrief}
        </h2>
        <dl className="mt-5 flex flex-col gap-4">
          {visible.map((row) => (
            <div key={row.label} className="flex items-start gap-3">
              <AJMIcon name={row.icon} size={22} className="mt-0.5 shrink-0" />
              <div className="min-w-0">
                <dt className="text-label text-fg-muted">{row.label}</dt>
                <dd className="text-body-s text-fg">{row.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  )
}
