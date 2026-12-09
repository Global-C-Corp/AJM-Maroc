import { PartnerLogo } from '@/components/home/Partners'
import { getDictionary, type Locale } from '@/lib/i18n'
import type { Partner, Post } from '@/payload-types'

/**
 * Attribution : éditeur, auteur, contributeurs, partenaires associés, crédits.
 * Chaque ligne n’apparaît que si l’information existe.
 */
export function Attribution({
  post,
  publisher,
  locale,
}: {
  post: Post
  publisher: string | null
  locale: Locale
}) {
  const t = getDictionary(locale)
  const partners = (post.partners ?? []).filter(
    (p): p is Partner => typeof p === 'object' && p !== null && p.active !== false,
  )
  const contributors = post.contributors ?? []
  const rows = [
    publisher ? { label: t.article.publisher, value: publisher } : null,
    post.author ? { label: t.article.author, value: post.author } : null,
    contributors.length
      ? {
          label: t.article.contributors,
          value: (
            <ul className="flex flex-col gap-1">
              {contributors.map((c, i) => (
                <li key={c.id ?? i}>
                  {c.name}
                  {c.role ? <span className="text-fg-muted"> — {c.role}</span> : null}
                </li>
              ))}
            </ul>
          ),
        }
      : null,
    post.credits
      ? { label: t.article.credits, value: <p className="whitespace-pre-line">{post.credits}</p> }
      : null,
  ].filter((row) => row !== null)

  if (!rows.length && !partners.length) return null

  return (
    <section aria-labelledby="attribution-title" className="mt-14 border-t border-border pt-8">
      <h2 id="attribution-title" className="font-heading text-h3 text-deep">
        {t.article.attribution}
      </h2>
      {rows.length ? (
        <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-[auto_1fr]">
          {rows.map((row) => (
            <div key={row.label} className="contents">
              <dt className="text-label font-semibold text-fg-muted">{row.label}</dt>
              <dd className="text-body-s">{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {partners.length ? (
        <div className="mt-8">
          <h3 className="text-label font-semibold text-fg-muted">{t.article.partners}</h3>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {partners.map((partner) => (
              <li key={partner.id}>
                <PartnerLogo partner={partner} externalLabel={t.common.externalLink} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
