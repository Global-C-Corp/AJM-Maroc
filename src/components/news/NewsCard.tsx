import Link from 'next/link'

import { zelligeAt } from '@/components/brand/ZelligeDefs'
import { ZelligePanel } from '@/components/brand/ZelligePanel'
import { AJMIcon } from '@/components/ui/Icon'
import { MediaImage } from '@/components/ui/MediaImage'
import type { PostCard } from '@/lib/data/queries'
import { cx, formatDate, formatDateRange, isoDate } from '@/lib/format'
import { getDictionary, type Locale } from '@/lib/i18n'
import { postPath } from '@/lib/i18n/routes'

/**
 * - `stack`   : image au-dessus (grille de l’archive, grande carte de la landing)
 * - `side`    : vignette à côté (cartes secondaires de la landing)
 * - `feature` : première carte de l’archive, sur deux colonnes
 * - `boxed`   : carte encadrée « À lire aussi », avec la raison de la suggestion
 */
export type NewsCardLayout = 'stack' | 'side' | 'feature' | 'boxed'

type Props = {
  post: PostCard
  locale: Locale
  layout?: NewsCardLayout
  /** Grande carte de la landing : titre plus grand. */
  large?: boolean
  headingLevel?: 'h2' | 'h3'
  priority?: boolean
  /** Libellé au-dessus du titre (`boxed`) : « Même projet »… */
  why?: string
}

const imageSizes: Record<NewsCardLayout, string> = {
  stack: '(min-width: 1000px) 400px, (min-width: 560px) 50vw, 100vw',
  side: '(min-width: 480px) 200px, 100vw',
  feature: '(min-width: 1000px) 700px, 100vw',
  boxed: '(min-width: 900px) 400px, 100vw',
}

/** Vignette : photo de la publication, sinon zellige (jamais de zone vide), pastille du projet. */
function Thumb({
  post,
  layout,
  priority,
}: {
  post: PostCard
  layout: NewsCardLayout
  priority?: boolean
}) {
  const small = layout === 'side'
  return (
    <div
      className={cx(
        'relative overflow-hidden bg-blue-ribbon-900',
        layout === 'boxed' ? 'aspect-video' : 'rounded-lg',
        small ? 'aspect-[4/3]' : layout !== 'boxed' && 'aspect-[16/10]',
      )}
    >
      {post.featuredMedia ? (
        <MediaImage
          media={post.featuredMedia}
          size="card"
          fill
          sizes={imageSizes[layout]}
          alt=""
          priority={priority}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <ZelligePanel
          zellige={zelligeAt(post.id)}
          shade
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      )}
      {post.project ? (
        <span
          className={cx(
            'absolute max-w-[calc(100%-1.5rem)] rounded-sm bg-accent font-semibold text-on-accent',
            small
              ? 'start-2 top-2 max-w-[calc(100%-1rem)] px-2 py-0.5 text-xs'
              : 'start-3 top-3 px-2.5 py-1 text-[0.8125rem]',
          )}
        >
          {post.project.name}
        </span>
      ) : null}
    </div>
  )
}

export function PostMeta({
  post,
  locale,
  className,
}: {
  post: Pick<PostCard, 'eventStart' | 'eventEnd' | 'publishedAt' | 'location'>
  locale: Locale
  className?: string
}) {
  const t = getDictionary(locale)
  const eventDates = post.eventStart
    ? formatDateRange(post.eventStart, post.eventEnd, locale)
    : null
  const published = formatDate(post.publishedAt, locale)
  const date = eventDates
    ? { label: t.article.dates, text: eventDates, iso: isoDate(post.eventStart) }
    : published
      ? { label: t.article.published, text: published, iso: isoDate(post.publishedAt) }
      : null
  if (!date && !post.location) return null
  return (
    <dl
      className={cx(
        'flex flex-wrap gap-x-[18px] gap-y-1 text-label font-normal text-fg-muted',
        className,
      )}
    >
      {date ? (
        <div className="inline-flex min-w-0 max-w-full items-center gap-1.5">
          <dt>
            <AJMIcon name="blank-calendar" size={16} label={date.label} />
          </dt>
          <dd>
            <time dateTime={date.iso}>{date.text}</time>
          </dd>
        </div>
      ) : null}
      {post.location ? (
        <div className="inline-flex min-w-0 max-w-full items-center gap-1.5">
          <dt>
            <AJMIcon name="location-pin-3" size={16} label={t.article.location} />
          </dt>
          <dd className="min-w-0 [overflow-wrap:anywhere]">{post.location}</dd>
        </div>
      ) : null}
    </dl>
  )
}

/**
 * Carte de publication. Toute la carte est cliquable via le lien du titre (pseudo-élément) ;
 * les informations absentes (lieu, projet, extrait) ne laissent aucune zone vide.
 */
export function NewsCard({
  post,
  locale,
  layout = 'stack',
  large,
  headingLevel = 'h3',
  priority,
  why,
}: Props) {
  const Heading = headingLevel
  const link = (
    <Link
      href={postPath(locale, post.slug)}
      className="rounded-sm group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4 after:absolute after:inset-0 after:rounded-lg after:content-['']"
    >
      {post.title}
    </Link>
  )

  if (layout === 'boxed') {
    return (
      <article className="group relative flex h-full overflow-hidden rounded-lg border border-border bg-surface max-[900px]:grid max-[900px]:grid-cols-[minmax(0,38%)_minmax(0,1fr)] min-[901px]:flex-col">
        <Thumb post={post} layout={layout} />
        <div className="flex flex-col gap-2 px-5 pt-1 pb-[22px] max-[900px]:pt-4 min-[901px]:pt-4">
          {why ? (
            <span className="text-[0.8125rem] font-semibold text-brand-strong">{why}</span>
          ) : null}
          <Heading className="text-card">{link}</Heading>
          <PostMeta post={post} locale={locale} className="mt-auto pt-1" />
        </div>
      </article>
    )
  }

  if (layout === 'side') {
    return (
      <article className="group relative grid min-w-0 grid-cols-1 content-start gap-4 min-[481px]:grid-cols-[minmax(0,200px)_minmax(0,1fr)]">
        <Thumb post={post} layout={layout} />
        <div>
          <PostMeta post={post} locale={locale} />
          <Heading className="mt-2 text-card">{link}</Heading>
        </div>
      </article>
    )
  }

  const feature = layout === 'feature'
  const text = (
    <>
      <PostMeta post={post} locale={locale} className={large ? 'mt-1' : undefined} />
      <Heading
        className={cx(feature ? 'text-section-s' : large ? 'mt-1 text-card-l' : 'text-card')}
      >
        {link}
      </Heading>
      {post.excerpt ? (
        <p
          className={cx(
            'max-w-[62ch] text-fg-muted',
            feature ? 'line-clamp-4 text-body' : 'text-base',
            !feature && !large && 'line-clamp-3',
          )}
        >
          {post.excerpt}
        </p>
      ) : null}
    </>
  )
  if (feature) {
    return (
      <article className="group relative grid gap-3 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center md:gap-x-9">
        <Thumb post={post} layout={layout} priority={priority} />
        <div className="flex flex-col gap-3">{text}</div>
      </article>
    )
  }
  return (
    <article className="group relative flex h-full flex-col gap-3">
      <Thumb post={post} layout={layout} priority={priority} />
      {text}
    </article>
  )
}
