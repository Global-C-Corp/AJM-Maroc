import Link from 'next/link'

import { AJMIcon, isIconName } from '@/components/ui/Icon'
import type { ProjectSummary } from '@/lib/data/queries'
import { cx } from '@/lib/cx'
import { getDictionary, type Locale } from '@/lib/i18n'
import { newsPath } from '@/lib/i18n/routes'

type Props = {
  projects: ProjectSummary[]
  locale: Locale
  selected: string | null
}

/**
 * Filtre par projet (sticky). Navigation par liens : fonctionne sans JavaScript,
 * l’état sélectionné est porté par `aria-current`. Les URLs `?projet=` ne sont pas indexées
 * (robots noindex côté page).
 */
export function ProjectFilter({ projects, locale, selected }: Props) {
  const t = getDictionary(locale)
  const items = [
    {
      key: 'all',
      href: newsPath(locale),
      label: t.news.allProjects,
      icon: null as string | null,
      current: !selected,
    },
    ...projects.map((p) => ({
      key: p.slug,
      href: newsPath(locale, { projet: p.slug }),
      label: p.name,
      icon: p.icon ?? null,
      current: selected === p.slug,
    })),
  ]
  return (
    <nav
      aria-label={t.news.filterLabel}
      data-sticky-filter=""
      className="sticky top-[calc(4.5rem+1px)] z-20 border-y border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85"
    >
      <div className="page-container">
        <ul className="-mx-1 flex scrollbar-thin gap-2 overflow-x-auto px-1 py-3">
          {items.map((item) => (
            <li key={item.key} className="shrink-0">
              <Link
                href={item.href}
                aria-current={item.current ? 'page' : undefined}
                scroll={false}
                className={cx(
                  'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-label font-semibold whitespace-nowrap transition-colors',
                  item.current
                    ? 'border-brand bg-brand text-on-brand'
                    : 'border-border bg-surface text-fg hover:border-brand hover:text-brand-strong',
                )}
              >
                {item.icon && isIconName(item.icon) ? <AJMIcon name={item.icon} size={18} /> : null}
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
