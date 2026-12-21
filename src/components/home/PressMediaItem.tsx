import { MediaImage } from '@/components/ui/MediaImage'
import { formatDate } from '@/lib/format'
import type { Locale } from '@/lib/i18n'
import type { PressMedia } from '@/payload-types'

/**
 * Tuile presse 180 × 72 (maquette) : logo (jamais retourné en RTL) ou nom du média.
 * Le titre et la date de l’article complètent le nom accessible du lien.
 */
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
  const title = item.articleTitle?.trim()
  // Titre cité dans la langue de l’article ; sans langue saisie, langue source du site (FR).
  const articleLang = item.language ?? 'fr'
  const titleLang = title && articleLang !== locale ? articleLang : undefined
  const details = [title, date].filter(Boolean).join(' — ')
  const body = (
    <>
      {item.logo && typeof item.logo === 'object' ? (
        <MediaImage
          media={item.logo}
          size="thumbnail"
          sizes="160px"
          className="max-h-12 w-auto max-w-[150px] object-contain"
          alt={item.name}
        />
      ) : (
        <span className="px-3 text-center font-heading text-body-l leading-tight font-semibold text-deep">
          {item.name}
        </span>
      )}
      {title || date ? (
        <span className="visually-hidden">
          {title ? <span lang={titleLang}>{title}</span> : null}
          {title && date ? ' — ' : null}
          {date}
        </span>
      ) : null}
    </>
  )
  const classes =
    'relative grid h-[72px] w-[180px] shrink-0 place-items-center rounded-md border border-border bg-surface transition-colors'
  if (!item.url) {
    return (
      <div className={classes} title={details || undefined}>
        {body}
      </div>
    )
  }
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      hrefLang={titleLang}
      tabIndex={hidden ? -1 : undefined}
      title={details || undefined}
      className={`${classes} hover:border-brand-strong`}
    >
      {body}
      <span className="visually-hidden">{externalLabel}</span>
    </a>
  )
}
