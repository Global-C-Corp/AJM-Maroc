import Link from 'next/link'

import { Glyph } from '@/components/ui/Glyph'
import { cx } from '@/lib/cx'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { newsPath } from '@/lib/i18n/routes'

type Props = { locale: Locale; page: number; totalPages: number; projet: string | null }

/** Pages affichées : 1 … p-1 p p+1 … n */
function pageWindow(page: number, total: number): Array<number | 'gap'> {
  const pages = new Set([1, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total))
  const sorted = [...pages].sort((a, b) => a - b)
  const result: Array<number | 'gap'> = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push('gap')
    result.push(p)
  })
  return result
}

/** Pagination par liens (sans JavaScript). Ne s’affiche pas s’il n’y a qu’une page. */
export function Pagination({ locale, page, totalPages, projet }: Props) {
  if (totalPages <= 1) return null
  const t = getDictionary(locale)
  const href = (p: number) => newsPath(locale, { projet, page: p })
  const linkBase =
    'inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md border px-3 text-label font-semibold transition-colors'
  return (
    <nav aria-label={t.news.pagination} className="mt-12">
      <p className="visually-hidden">{format(t.news.pageOf, { page, total: totalPages })}</p>
      <ul className="flex flex-wrap items-center justify-center gap-2">
        <li>
          {page > 1 ? (
            <Link
              href={href(page - 1)}
              rel="prev"
              className={cx(
                linkBase,
                'border-border bg-surface hover:border-brand hover:text-brand-strong',
              )}
            >
              <Glyph name="arrow-left" size={16} />
              <span>{t.news.previousPage}</span>
            </Link>
          ) : null}
        </li>
        {pageWindow(page, totalPages).map((p, i) =>
          p === 'gap' ? (
            <li key={`gap-${i}`} aria-hidden="true" className="px-1 text-fg-muted">
              …
            </li>
          ) : (
            <li key={p}>
              <Link
                href={href(p)}
                aria-current={p === page ? 'page' : undefined}
                aria-label={format(t.news.pageOf, { page: p, total: totalPages })}
                className={cx(
                  linkBase,
                  p === page
                    ? 'border-brand bg-brand text-on-brand'
                    : 'border-border bg-surface hover:border-brand hover:text-brand-strong',
                )}
              >
                {p}
              </Link>
            </li>
          ),
        )}
        <li>
          {page < totalPages ? (
            <Link
              href={href(page + 1)}
              rel="next"
              className={cx(
                linkBase,
                'border-border bg-surface hover:border-brand hover:text-brand-strong',
              )}
            >
              <span>{t.news.nextPage}</span>
              <Glyph name="arrow-right" size={16} />
            </Link>
          ) : null}
        </li>
      </ul>
    </nav>
  )
}
