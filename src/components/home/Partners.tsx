import { MediaImage } from '@/components/ui/MediaImage'
import { listSeparator } from '@/lib/format'
import { getDictionary, type Locale } from '@/lib/i18n'
import { homeSections } from '@/lib/i18n/routes'
import { type PartnerCategory, partnerCategoryOptions } from '@/lib/partners'
import type { Partner } from '@/payload-types'

/** PartnerLogo — logo (jamais retourné en RTL) ou nom, lien externe optionnel (articles). */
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
        className="max-h-14 w-auto object-contain"
        alt={partner.name}
      />
    ) : (
      <span className="text-center font-medium text-fg">{partner.name}</span>
    )
  const classes =
    'flex min-h-20 items-center justify-center rounded-md border border-border bg-surface p-4'
  if (!partner.url) return <div className={classes}>{content}</div>
  return (
    <a
      href={partner.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${classes} transition-colors hover:border-brand-strong`}
    >
      {content}
      <span className="visually-hidden">{externalLabel}</span>
    </a>
  )
}

/** Nom d’un partenaire, lié à son site s’il est renseigné. */
function PartnerName({ partner, externalLabel }: { partner: Partner; externalLabel: string }) {
  if (!partner.url) return <>{partner.name}</>
  return (
    <a
      href={partner.url}
      target="_blank"
      rel="noopener noreferrer"
      className="underline decoration-border underline-offset-4 hover:text-brand-strong hover:decoration-current"
    >
      {partner.name}
      <span className="visually-hidden"> {externalLabel}</span>
    </a>
  )
}

/**
 * « Partenaires » : partenaires actifs de la collection Partners, regroupés par catégorie
 * (maquette). Les partenaires sans catégorie rejoignent « Autres partenaires ».
 */
export function Partners({ partners, locale }: { partners: Partner[]; locale: Locale }) {
  if (!partners.length) return null
  const t = getDictionary(locale)
  const groups = partnerCategoryOptions
    .map(({ value }) => ({
      key: value,
      items: partners.filter((p) => (p.category ?? 'other') === value),
    }))
    .filter((group) => group.items.length)
  const label = (key: PartnerCategory) => t.partners.categories[key]

  return (
    <section id={homeSections.partners} aria-labelledby="partners-title" className="section-pad">
      <div className="page-container grid gap-[clamp(32px,6vw,96px)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <div>
          <h2 id="partners-title" className="text-section">
            {t.partners.heading}
          </h2>
          <p className="mt-4 max-w-[52ch]">{t.partners.intro}</p>
        </div>
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {groups.map((group) => (
            <li key={group.key} className="border-t border-border py-5">
              <h3 className="font-body text-body-l font-semibold tracking-normal">
                {label(group.key)}
              </h3>
              <p className="mt-1 text-base text-fg-muted">
                {group.items.map((partner, i) => (
                  <span key={partner.id}>
                    {i > 0 ? listSeparator(locale) : null}
                    <PartnerName partner={partner} externalLabel={t.common.externalLink} />
                  </span>
                ))}
                .
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
