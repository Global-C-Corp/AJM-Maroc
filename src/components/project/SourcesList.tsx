import Link from 'next/link'

import { formatDate, isoDate } from '@/lib/format'
import { getDictionary, type Locale } from '@/lib/i18n'
import { isExternalUrl, safeHref } from '@/lib/projects/view'
import type { Project } from '@/payload-types'

/**
 * Bloc 9 : sources et références de la page (type, titre lié, éditeur, date). Placé en fin de
 * colonne de texte, comme dans la maquette. Une source sans lien sûr reste en texte simple.
 */
export function SourcesList({ project, locale }: { project: Project; locale: Locale }) {
  const sources = project.sources ?? []
  if (!sources.length) return null
  const t = getDictionary(locale)
  const p = t.projectPage
  return (
    <section aria-labelledby="sources-title" className="mt-[1.8em]">
      <h2 id="sources-title" className="text-[clamp(1.75rem,1.4rem+1vw,2.125rem)] leading-[1.15]">
        {p.sourcesTitle}
      </h2>
      <ul className="mt-4 grid gap-3">
        {sources.map((source, index) => {
          const href = safeHref(source.url)
          const external = isExternalUrl(href)
          const date = formatDate(source.publishedAt, locale)
          const label = source.publisher ? `${source.publisher}, ${source.title}` : source.title
          return (
            <li
              key={source.id ?? index}
              className="grid grid-cols-[6.5em_minmax(0,1fr)] gap-x-4 text-body-s"
            >
              <span className="pt-0.5 text-[0.8125rem] font-semibold tracking-wide text-fg-muted uppercase">
                {p.sourceTypes[source.sourceType]}
              </span>
              <span>
                {href && external ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-1 underline-offset-[3px] hover:text-brand-strong"
                  >
                    {label}
                    <span className="visually-hidden"> {t.common.externalLink}</span>
                  </a>
                ) : href ? (
                  <Link
                    href={href}
                    className="underline decoration-1 underline-offset-[3px] hover:text-brand-strong"
                  >
                    {label}
                  </Link>
                ) : (
                  label
                )}
                {date ? (
                  <>
                    {' · '}
                    <time dateTime={isoDate(source.publishedAt)}>{date}</time>
                  </>
                ) : null}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
