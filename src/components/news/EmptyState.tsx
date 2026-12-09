import { AJMButtonLink } from '@/components/ui/Button'
import { AJMIcon } from '@/components/ui/Icon'

/** État vide : explication + action vers toutes les actualités. */
export function EmptyState({
  title,
  text,
  action,
}: {
  title: string
  text: string
  action?: { href: string; label: string }
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-lg border border-dashed border-border bg-bg-muted px-6 py-12 text-center">
      <AJMIcon name="news-paper" size={48} />
      <h2 className="text-h3 text-deep">{title}</h2>
      <p className="text-fg-muted">{text}</p>
      {action ? (
        <AJMButtonLink href={action.href} variant="secondary" arrow>
          {action.label}
        </AJMButtonLink>
      ) : null}
    </div>
  )
}
