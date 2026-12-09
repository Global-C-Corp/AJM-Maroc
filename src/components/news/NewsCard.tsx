import Link from 'next/link'

import { AJMIcon } from '@/components/ui/Icon'
import { MediaImage } from '@/components/ui/MediaImage'
import type { PostCard } from '@/lib/data/queries'
import { cx, formatDate, formatDateRange, isoDate } from '@/lib/format'
import { getDictionary, type Locale } from '@/lib/i18n'
import { postPath } from '@/lib/i18n/routes'

type Props = {
  post: PostCard
  locale: Locale
  featured?: boolean
  headingLevel?: 'h2' | 'h3'
  priority?: boolean
}

/**
 * Carte de publication (landing + archive). Toute la carte est cliquable via le lien du titre.
 * Les informations absentes (image, lieu, projet) ne créent aucune zone vide.
 */
export function NewsCard({ post, locale, featured, headingLevel = 'h3', priority }: Props) {
  const t = getDictionary(locale)
  const Heading = headingLevel
  const eventDates = post.eventStart
    ? formatDateRange(post.eventStart, post.eventEnd, locale)
    : null
  const published = formatDate(post.publishedAt, locale)
  const hasImage = Boolean(post.featuredMedia)

  return (
    <article
      className={cx(
        'group relative flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-card transition-shadow focus-within:shadow-raised hover:shadow-raised',
        // La largeur (col-span) est portée par l’élément de grille parent (<li>).
        featured && hasImage && 'md:grid md:grid-cols-2',
      )}
    >
      {hasImage ? (
        <div
          className={cx(
            'relative aspect-[16/10] overflow-hidden bg-bg-subtle',
            featured && 'md:aspect-auto md:h-full',
          )}
        >
          <MediaImage
            media={post.featuredMedia}
            size="card"
            fill
            sizes={
              featured
                ? '(min-width: 768px) 620px, 100vw'
                : '(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw'
            }
            className="transition-transform duration-500 group-hover:scale-[1.03]"
            priority={priority}
          />
        </div>
      ) : null}
      <div className={cx('flex flex-1 flex-col gap-3 p-6', featured && 'md:p-8')}>
        {post.project ? (
          <span className="w-fit rounded-full bg-bg-subtle px-3 py-1 text-label font-semibold text-brand-strong">
            {post.project.name}
          </span>
        ) : null}
        <Heading className={cx('font-heading text-deep', featured ? 'text-h2' : 'text-h3')}>
          <Link
            href={postPath(locale, post.slug)}
            className="rounded-sm group-hover:text-brand-strong after:absolute after:inset-0 after:content-['']"
          >
            {post.title}
          </Link>
        </Heading>
        {post.excerpt ? (
          <p
            className={cx('text-body-s text-fg-muted', featured ? 'line-clamp-4' : 'line-clamp-3')}
          >
            {post.excerpt}
          </p>
        ) : null}
        <dl className="mt-auto flex flex-wrap gap-x-4 gap-y-1.5 pt-2 text-label text-fg-muted">
          {eventDates ? (
            <div className="flex items-center gap-1.5">
              <dt>
                <AJMIcon name="calendar-mark" size={16} label={t.article.dates} />
              </dt>
              <dd>
                <time dateTime={isoDate(post.eventStart)}>{eventDates}</time>
              </dd>
            </div>
          ) : published ? (
            <div className="flex items-center gap-1.5">
              <dt>
                <AJMIcon name="calendar-mark" size={16} label={t.article.published} />
              </dt>
              <dd>
                <time dateTime={isoDate(post.publishedAt)}>{published}</time>
              </dd>
            </div>
          ) : null}
          {post.location ? (
            <div className="flex items-center gap-1.5">
              <dt>
                <AJMIcon name="location-pin-3" size={16} label={t.article.location} />
              </dt>
              <dd>{post.location}</dd>
            </div>
          ) : null}
        </dl>
      </div>
    </article>
  )
}
