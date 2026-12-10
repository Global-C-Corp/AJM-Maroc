import Link from 'next/link'

import { AJMIcon, isIconName } from '@/components/ui/Icon'

/** État vide (maquette) : icône du projet, explication, retour à toutes les actualités. */
export function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon?: string | null
  title: string
  text: string
  action?: { href: string; label: string }
}) {
  return (
    <div className="grid justify-items-start gap-3 rounded-lg bg-bg-subtle p-10">
      <AJMIcon name={isIconName(icon) ? icon : 'news-paper'} size={56} />
      <h2 className="text-h3">{title}</h2>
      <p className="max-w-[60ch] text-fg-muted">{text}</p>
      {action ? (
        <Link
          href={action.href}
          className="mt-1 inline-flex min-h-12 items-center rounded-md bg-brand px-[22px] text-button text-on-brand transition-colors hover:bg-brand-hover"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  )
}
