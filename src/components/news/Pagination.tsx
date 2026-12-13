import Link from 'next/link'

import { cx } from '@/lib/cx'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { newsPagePath } from '@/lib/i18n/routes'

/**
 * Pagination explorable de l’archive (D11) : vrais liens `<a href>` vers `/actualites/page/<n>/`.
 * Fenêtre de numéros autour de la page courante, première et dernière toujours présentes.
 */
export function Pagination({
  locale,
  page,
  pageCount,
}: {
  locale: Locale
  page: number
  pageCount: number
}) {
  if (pageCount <= 1) return null
  const t = getDictionary(locale)
  const numbers = new Set([1, pageCount, page - 1, page, page + 1])
  const shown = [...numbers].filter((n) => n >= 1 && n <= pageCount).sort((a, b) => a - b)

  const item =
    'inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-3 text-button transition-colors'
  const link = cx(item, 'border-[1.5px] border-brand-strong text-brand-strong hover:bg-bg-subtle')

  return (
    <nav aria-label={t.news.pagination} className="mt-10">
      <ul className="flex flex-wrap items-center gap-2">
        {page > 1 ? (
          <li>
            <Link href={newsPagePath(locale, page - 1)} rel="prev" className={link}>
              {t.news.previousPage}
            </Link>
          </li>
        ) : null}
        {shown.map((n, i) => (
          <li key={n} className="flex items-center gap-2">
            {i > 0 && n - shown[i - 1] > 1 ? (
              <span aria-hidden="true" className="text-fg-muted">
                …
              </span>
            ) : null}
            {n === page ? (
              <span aria-current="page" className={cx(item, 'bg-brand-strong text-white')}>
                <span className="visually-hidden">
                  {format(t.news.pageOf, { page, total: pageCount })}
                </span>
                <span aria-hidden="true">{n}</span>
              </span>
            ) : (
              <Link
                href={newsPagePath(locale, n)}
                className={link}
                aria-label={format(t.news.pageOf, { page: n, total: pageCount })}
              >
                {n}
              </Link>
            )}
          </li>
        ))}
        {page < pageCount ? (
          <li>
            <Link href={newsPagePath(locale, page + 1)} rel="next" className={link}>
              {t.news.nextPage}
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  )
}
