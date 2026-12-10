import Link from 'next/link'

import type { NewsStats, ProjectSummary } from '@/lib/data/queries'
import { cx } from '@/lib/cx'
import { getDictionary, type Locale } from '@/lib/i18n'
import { newsPath } from '@/lib/i18n/routes'

type Props = {
  projects: ProjectSummary[]
  stats: NewsStats
  locale: Locale
  selected: string | null
}

/**
 * Barre de filtre collante (maquette) : une pastille par projet avec son nombre de publications.
 * Navigation par liens : fonctionne sans JavaScript, l’état sélectionné est porté par
 * `aria-current`. Les URLs `?projet=` ne sont pas indexées (robots noindex côté page).
 */
export function ProjectFilter({ projects, stats, locale, selected }: Props) {
  const t = getDictionary(locale)
  const items = [
    {
      key: 'all',
      href: newsPath(locale),
      label: t.news.allProjects,
      title: undefined as string | undefined,
      count: stats.total,
      current: !selected,
    },
    ...projects.map((p) => ({
      key: p.slug,
      href: newsPath(locale, { projet: p.slug }),
      label: p.shortName || p.name,
      title: p.shortName ? p.name : undefined,
      count: stats.byProject[p.id] ?? 0,
      current: selected === p.slug,
    })),
  ]
  return (
    <nav
      aria-label={t.news.filterLabel}
      data-sticky-filter=""
      className="sticky top-0 z-20 border-b border-border bg-bg/94 backdrop-blur-[8px]"
    >
      <div className="page-container flex items-center gap-3 py-3">
        <span
          aria-hidden="true"
          className="hidden shrink-0 text-label font-semibold text-fg-muted min-[601px]:block"
        >
          {t.news.filterShort}
        </span>
        <ul className="scrollbar-none flex gap-2 overflow-x-auto [mask-image:linear-gradient(90deg,#000_92%,transparent)] px-0.5 py-1 rtl:[mask-image:linear-gradient(270deg,#000_92%,transparent)]">
          {items.map((item) => (
            <li key={item.key} className="shrink-0">
              <Link
                href={item.href}
                aria-current={item.current ? 'page' : undefined}
                title={item.title}
                scroll={false}
                className={cx(
                  'group inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] px-3.5 text-body-s font-medium whitespace-nowrap transition-colors',
                  item.current
                    ? 'border-brand bg-brand text-white'
                    : 'border-border bg-surface hover:border-brand-strong',
                  !item.current && item.count === 0 ? 'text-fg-muted' : !item.current && 'text-fg',
                )}
              >
                {item.label}
                {item.title ? <span className="visually-hidden"> — {item.title}</span> : null}
                <span
                  className={cx(
                    'text-[0.8125rem] tabular-nums',
                    item.current ? 'text-blue-ribbon-100' : 'text-fg-muted',
                  )}
                >
                  {item.count}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
