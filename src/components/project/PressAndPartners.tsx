import type { PartnerName } from '@/lib/data/queries'
import { cx, formatDate, isoDate, languageName } from '@/lib/format'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { localeMeta } from '@/lib/i18n/config'
import { isExternalUrl, relationId } from '@/lib/projects/view'
import type { PressMedia, Project } from '@/payload-types'

type PartnerRow = NonNullable<Project['partners']>[number]

const sectionTitle = 'text-[clamp(1.75rem,1.3rem+1.4vw,2.375rem)] leading-[1.1]'

function PressList({ items, locale }: { items: PressMedia[]; locale: Locale }) {
  const p = getDictionary(locale).projectPage
  return (
    <ul className="mt-6 border-t border-border">
      {items.map((item) => {
        const date = formatDate(item.publicationDate, locale)
        const title = item.articleTitle?.trim() || item.name
        const foreign = item.language && item.language !== locale ? item.language : null
        const href = isExternalUrl(item.url) ? item.url : null
        const note = [
          foreign ? format(p.inLanguage, { language: languageName(foreign, locale) }) : null,
          href ? p.newTab : null,
        ]
          .filter(Boolean)
          .join(', ')
        return (
          <li
            key={item.id}
            className="grid gap-x-5 gap-y-1 border-b border-border py-4 min-[521px]:grid-cols-[10em_minmax(0,1fr)]"
          >
            <span className="font-semibold">
              {item.name}
              {date ? (
                <small className="block text-label font-normal text-fg-muted">
                  <time dateTime={isoDate(item.publicationDate)}>{date}</time>
                </small>
              ) : null}
            </span>
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                lang={foreign ? localeMeta[foreign].hreflang : undefined}
                dir={foreign ? localeMeta[foreign].dir : undefined}
                className="underline decoration-1 underline-offset-[3px] hover:text-brand-strong"
              >
                {title}{' '}
                {note ? (
                  <span
                    lang={foreign ? locale : undefined}
                    dir={foreign ? localeMeta[locale].dir : undefined}
                    className="text-[0.8125rem] whitespace-nowrap text-fg-muted"
                  >
                    {note}
                  </span>
                ) : null}
              </a>
            ) : (
              <span lang={foreign ? localeMeta[foreign].hreflang : undefined}>{title}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function PartnerList({
  rows,
  names,
  locale,
}: {
  rows: PartnerRow[]
  names: PartnerName[]
  locale: Locale
}) {
  const t = getDictionary(locale)
  const byId = new Map(names.map((n) => [n.id, n]))
  return (
    <ul aria-labelledby="partners-title" className="mt-6 border-t border-border">
      {rows.map((row, index) => {
        const id = relationId(row.partner)
        const partner = id === null ? undefined : byId.get(id)
        if (!partner) return null
        return (
          <li
            key={row.id ?? index}
            className="flex justify-between gap-4 border-b border-border py-3.5"
          >
            {partner.url ? (
              <a
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline-offset-[3px] hover:underline"
              >
                {partner.name}
                <span className="visually-hidden"> {t.common.externalLink}</span>
              </a>
            ) : (
              <b className="font-semibold">{partner.name}</b>
            )}
            {/* Rôle et période sur deux lignes : un rôle peut lui-même contenir des dates. */}
            {row.role || row.period ? (
              <span className="grid content-start gap-0.5 text-end text-label font-normal text-fg-muted">
                {row.role ? <span>{row.role}</span> : null}
                {row.period ? <span className="tabular-nums">{row.period}</span> : null}
              </span>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Bloc 8 : revue de presse du projet (PressMedia actifs liés) et partenaires avec leur rôle.
 * Chaque colonne n’apparaît que si elle a du contenu ; sans les deux, rien n’est rendu.
 */
export function PressAndPartners({
  press,
  partners,
  partnerNames,
  locale,
}: {
  press: PressMedia[]
  partners: PartnerRow[]
  partnerNames: PartnerName[]
  locale: Locale
}) {
  const known = new Set(partnerNames.map((n) => n.id))
  // Un partenaire supprimé laisse une ligne à `null` (clé étrangère `set null`) : ignorée.
  const rows = partners.filter((row) => {
    const id = relationId(row.partner)
    return id !== null && known.has(id)
  })
  if (!press.length && !rows.length) return null
  const p = getDictionary(locale).projectPage
  const both = press.length > 0 && rows.length > 0
  return (
    <section id="presse" className="py-[clamp(52px,6vw,88px)]">
      <div
        className={cx(
          'page-container grid gap-[clamp(32px,5vw,72px)]',
          both && 'min-[901px]:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]',
        )}
      >
        {press.length ? (
          <div>
            <h2 className={sectionTitle}>{p.pressTitle}</h2>
            <PressList items={press} locale={locale} />
          </div>
        ) : null}
        {rows.length ? (
          <div>
            <h2 id="partners-title" className={sectionTitle}>
              {p.partnersTitle}
            </h2>
            <PartnerList rows={rows} names={partnerNames} locale={locale} />
          </div>
        ) : null}
      </div>
    </section>
  )
}
