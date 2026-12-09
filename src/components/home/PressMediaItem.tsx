import { MediaImage } from '@/components/ui/MediaImage'
import { formatDate } from '@/lib/format'
import type { Locale } from '@/lib/i18n'
import type { PressMedia } from '@/payload-types'

/** Élément presse : logo (jamais retourné en RTL) ou nom du média, titre et date optionnels. */
export function PressMediaItem({
  item,
  locale,
  externalLabel,
  hidden,
}: {
  item: PressMedia
  locale: Locale
  externalLabel: string
  hidden?: boolean
}) {
  const date = formatDate(item.publicationDate, locale)
  const body = (
    <>
      <span className="flex h-12 items-center">
        {item.logo && typeof item.logo === 'object' ? (
          <MediaImage
            media={item.logo}
            size="thumbnail"
            sizes="160px"
            className="h-10 w-auto max-w-40 object-contain"
            alt={item.name}
          />
        ) : (
          <span className="font-heading text-h3 text-deep">{item.name}</span>
        )}
      </span>
      {item.articleTitle ? (
        <span className="line-clamp-2 text-body-s text-fg">{item.articleTitle}</span>
      ) : null}
      {date ? <span className="text-label text-fg-muted">{date}</span> : null}
    </>
  )
  const classes =
    'flex h-full w-64 shrink-0 flex-col gap-2 rounded-lg border border-border bg-surface p-5 transition-colors'
  if (!item.url) return <div className={classes}>{body}</div>
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={hidden ? -1 : undefined}
      className={`${classes} hover:border-brand hover:bg-bg-subtle`}
    >
      {body}
      <span className="visually-hidden">{externalLabel}</span>
    </a>
  )
}
