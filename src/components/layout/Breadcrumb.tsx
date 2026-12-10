import Link from 'next/link'

import { cx } from '@/lib/cx'

export type Crumb = { label: string; href?: string }

/**
 * Fil d’Ariane du bandeau bleu (maquettes) : séparateurs « / », texte bleu clair.
 * Le dernier élément est la page courante (non cliquable).
 */
export function Breadcrumb({
  items,
  label,
  className,
}: {
  items: Crumb[]
  label: string
  className?: string
}) {
  return (
    <nav aria-label={label} className={className}>
      <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-label font-normal text-on-brand-muted">
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-2.5">
              {index > 0 ? (
                <span aria-hidden="true" className="opacity-60">
                  /
                </span>
              ) : null}
              {item.href && !last ? (
                <Link href={item.href} className="rounded-sm underline-offset-4 hover:underline">
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? 'page' : undefined}
                  className={cx(last && 'line-clamp-1')}
                >
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
