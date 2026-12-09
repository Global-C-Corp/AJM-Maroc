import Link from 'next/link'

import { Glyph } from '@/components/ui/Glyph'

export type Crumb = { label: string; href?: string }

/** Fil d’Ariane. Le dernier élément est la page courante (non cliquable). */
export function Breadcrumb({ items, label }: { items: Crumb[]; label: string }) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-label text-fg-muted">
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="rounded-sm underline-offset-4 hover:text-brand-strong hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? 'page' : undefined}
                  className={last ? 'line-clamp-1 text-fg' : undefined}
                >
                  {item.label}
                </span>
              )}
              {!last ? <Glyph name="chevron-right" size={14} /> : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
