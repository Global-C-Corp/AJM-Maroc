import { formatDate, isoDate, listSeparator } from '@/lib/format'
import { getDictionary, type Locale } from '@/lib/i18n'
import type { Partner, Post } from '@/payload-types'

/**
 * Informations de publication (maquette) : éditeur, auteur, contributeurs, partenaires associés,
 * crédits, dates. Chaque ligne n’apparaît que si l’information existe.
 */
export function Attribution({
  post,
  publisher,
  author,
  locale,
}: {
  post: Post
  publisher: string | null
  /** Auteur nommé (compte lié, sinon texte libre) — identique aux données structurées. */
  author: { name: string; jobTitle?: string | null } | null
  locale: Locale
}) {
  const t = getDictionary(locale)
  const partners = (post.partners ?? []).filter(
    (p): p is Partner => typeof p === 'object' && p !== null && p.active !== false,
  )
  const contributors = post.contributors ?? []
  const published = formatDate(post.publishedAt, locale)
  const updated = formatDate(post.updatedAt, locale)
  // « mis à jour le {date} » : la date reste un élément <time>, quelle que soit sa place dans la phrase.
  const [before = '', after = ''] = t.article.updatedOn.split('{date}')

  const rows = [
    publisher ? { label: t.article.publisher, value: publisher } : null,
    author
      ? {
          label: t.article.author,
          value: (
            <>
              {author.name}
              {author.jobTitle ? <span className="text-fg-muted"> — {author.jobTitle}</span> : null}
            </>
          ),
        }
      : null,
    contributors.length
      ? {
          label: t.article.contributors,
          value: (
            <ul>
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
    partners.length
      ? {
          label: t.article.partners,
          value: partners.map((partner, i) => (
            <span key={partner.id}>
              {i > 0 ? listSeparator(locale) : null}
              {partner.url ? (
                <a
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-strong underline underline-offset-[3px]"
                >
                  {partner.name}
                  <span className="visually-hidden"> {t.common.externalLink}</span>
                </a>
              ) : (
                partner.name
              )}
            </span>
          )),
        }
      : null,
    post.credits
      ? { label: t.article.credits, value: <p className="whitespace-pre-line">{post.credits}</p> }
      : null,
    published
      ? {
          label: t.article.publication,
          value: (
            <>
              {t.article.published} <time dateTime={isoDate(post.publishedAt)}>{published}</time>
              {updated && updated !== published ? (
                <>
                  {' · '}
                  {before}
                  <time dateTime={isoDate(post.updatedAt)}>{updated}</time>
                  {after}
                </>
              ) : null}
            </>
          ),
        }
      : null,
  ].filter((row) => row !== null)

  if (!rows.length) return null

  return (
    <section aria-labelledby="attribution-title" className="mt-[2.4em] border-t-2 border-fg pt-6">
      <h2 id="attribution-title" className="visually-hidden">
        {t.article.attribution}
      </h2>
      <dl className="text-base">
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid gap-x-5 gap-y-1 border-b border-border py-2.5 min-[561px]:grid-cols-[10em_minmax(0,1fr)]"
          >
            <dt className="text-fg-muted">{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
