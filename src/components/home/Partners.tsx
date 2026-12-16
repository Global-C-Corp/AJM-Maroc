import { PartnerMarquee } from '@/components/home/PartnerMarquee'
import { AJMIcon } from '@/components/ui/Icon'
import { MediaImage } from '@/components/ui/MediaImage'
import { toImage } from '@/lib/data/media'
import { getDictionary, type Locale } from '@/lib/i18n'
import { homeSections } from '@/lib/i18n/routes'
import { partnerInitials, splitPartnerRows } from '@/lib/partner-marquee'
import { isExternalUrl } from '@/lib/projects/view'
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

const categories = [
  {
    key: 'institution',
    icon: 'office-building-1',
    description: 'Ministères et organismes qui soutiennent nos actions.',
  },
  {
    key: 'university',
    icon: 'graduation-cap',
    description: 'Universités associées à nos recherches et formations.',
  },
  {
    key: 'foundation',
    icon: null,
    description: 'Fondations qui financent et co-organisent nos projets.',
  },
  {
    key: 'community',
    icon: 'group-meeting-approval',
    description: 'Communautés juives qui font vivre le patrimoine avec nous.',
  },
] as const

/** Icône main/étoile de la maquette fournie (Streamline Flex Color, CC BY 4.0). */
function FoundationIcon() {
  return (
    <svg
      className="shrink-0"
      viewBox="0 0 14 14"
      width="32"
      height="32"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke="var(--ic-ink,#0f38be)" strokeLinecap="round" strokeLinejoin="round">
        <path
          fill="var(--ic-paper,#fff)"
          d="M9.568 1.255a.466.466 0 0 1 .864 0l.587 1.433 1.593.14c.416.036.578.56.255.824l-.947.778a.47.47 0 0 0-.16.46l.314 1.452a.466.466 0 0 1-.715.486L10 5.92l-1.359.91a.466.466 0 0 1-.715-.487L8.24 4.89a.47.47 0 0 0-.16-.459l-.947-.778a.466.466 0 0 1 .255-.825l1.593-.14.587-1.432Z"
        />
        <path
          fill="var(--ic-fill,#d7e8ff)"
          d="m7.52 9.93-3.898-.7 1.105.198a1.321 1.321 0 0 0 .555-2.582l-1.159-.292a8 8 0 0 0-2.448-.227l-.692.043-.17 5.192 3.347 1.185a6.93 6.93 0 0 0 4.919-.113l3.228-1.311a1.238 1.238 0 0 0-.751-2.352l-4.037.958Z"
        />
      </g>
    </svg>
  )
}

function PartnerTile({
  partner,
  duplicate,
  externalLabel,
}: {
  partner: Partner
  duplicate: boolean
  externalLabel: string
}) {
  const logo = toImage(partner.logo, 'thumbnail')
  const content = (
    <>
      <span className="partner-monogram" aria-hidden="true">
        {logo && !logo.isVideo && logo.mimeType?.startsWith('image/') ? (
          <MediaImage
            media={partner.logo}
            size="thumbnail"
            sizes="44px"
            alt=""
            className="h-full w-full object-contain"
          />
        ) : (
          partnerInitials(partner.name)
        )}
      </span>
      <span className="partner-tile-name" dir="auto">
        {partner.name}
      </span>
    </>
  )
  return isExternalUrl(partner.url) ? (
    <a
      className="partner-tile"
      href={partner.url}
      target="_blank"
      rel="noopener noreferrer"
      draggable={false}
      tabIndex={duplicate ? -1 : undefined}
    >
      {content}
      {!duplicate && <span className="visually-hidden"> {externalLabel}</span>}
    </a>
  ) : (
    <div className="partner-tile">{content}</div>
  )
}

/** Accueil : quatre catégories éditoriales, puis tous les partenaires actifs (y compris « autres »). */
export function Partners({ partners, locale }: { partners: Partner[]; locale: Locale }) {
  if (!partners.length) return null
  const t = getDictionary(locale)
  const rows = splitPartnerRows(partners).filter((row) => row.length > 0)
  const items = (row: Partner[], duplicate: boolean) =>
    row.map((partner) => (
      <li key={partner.id}>
        <PartnerTile
          partner={partner}
          duplicate={duplicate}
          externalLabel={t.common.externalLink}
        />
      </li>
    ))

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
          {categories.map(({ key, icon, description }) => (
            <li key={key} className="border-t border-border py-5">
              <h3 className="flex items-center gap-3 font-body text-body-l font-semibold tracking-normal">
                {icon ? <AJMIcon name={icon} size={32} className="shrink-0" /> : <FoundationIcon />}
                {t.partners.categories[key]}
              </h3>
              <p
                lang={locale !== 'fr' ? 'fr' : undefined}
                dir="ltr"
                className="mt-1.5 text-base leading-normal text-fg-muted"
              >
                {description}
              </p>
            </li>
          ))}
        </ul>
      </div>
      <div className="page-container mt-[clamp(40px,5vw,64px)]">
        <h3 className="visually-hidden">{t.partners.logos}</h3>
        <PartnerMarquee
          rtl={locale === 'ar' || locale === 'he'}
          rows={rows.map((row) => ({ items: items(row, false), duplicate: items(row, true) }))}
          labels={{
            pause: t.press.pause,
            play: t.press.play,
            previous: t.partners.previous,
            next: t.partners.next,
          }}
        />
      </div>
    </section>
  )
}
