import { MediaImage } from '@/components/ui/MediaImage'
import { getDictionary, type Locale } from '@/lib/i18n'
import { homeSections } from '@/lib/i18n/routes'
import type { Partner } from '@/payload-types'

/** PartnerLogo — logo (jamais retourné en RTL) ou nom, lien externe optionnel. */
export function PartnerLogo({
  partner,
  externalLabel,
}: {
  partner: Partner
  externalLabel: string
}) {
  const content =
    partner.logo && typeof partner.logo === 'object' ? (
      <MediaImage
        media={partner.logo}
        size="thumbnail"
        sizes="180px"
        className="max-h-16 w-auto object-contain"
        alt={partner.name}
      />
    ) : (
      <span className="text-center font-heading text-body-l font-semibold text-deep">
        {partner.name}
      </span>
    )
  const classes =
    'flex h-28 items-center justify-center rounded-lg border border-border bg-surface p-5'
  if (!partner.url) return <div className={classes}>{content}</div>
  return (
    <a
      href={partner.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${classes} transition-colors hover:border-brand hover:bg-bg-subtle`}
    >
      {content}
      <span className="visually-hidden">{externalLabel}</span>
    </a>
  )
}

export function Partners({ partners, locale }: { partners: Partner[]; locale: Locale }) {
  if (!partners.length) return null
  const t = getDictionary(locale)
  return (
    <section id={homeSections.partners} aria-labelledby="partners-title" className="section-pad">
      <div className="page-container">
        <h2 id="partners-title" className="text-h2 text-deep">
          {t.partners.heading}
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {partners.map((partner) => (
            <li key={partner.id}>
              <PartnerLogo partner={partner} externalLabel={t.common.externalLink} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
