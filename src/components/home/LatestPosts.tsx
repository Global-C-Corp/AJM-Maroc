import Link from 'next/link'

import { NewsCard } from '@/components/news/NewsCard'
import { fallbackAttrs, latestNewsIntro, pickLocalized } from '@/content/institutional'
import type { PostCard } from '@/lib/data/queries'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { homeSections, newsPath } from '@/lib/i18n/routes'

/** « Dernières nouvelles et événements » : une grande carte et deux cartes secondaires. */
export function LatestPosts({
  posts,
  total,
  locale,
}: {
  posts: PostCard[]
  total: number
  locale: Locale
}) {
  if (!posts.length) return null
  const t = getDictionary(locale)
  const intro = pickLocalized(latestNewsIntro, locale)
  const [first, ...rest] = posts
  return (
    <section
      id={homeSections.news}
      aria-labelledby="latest-title"
      className="bg-bg-subtle section-pad"
    >
      <div className="page-container">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 id="latest-title" className="text-section">
            {t.latestNews.heading}
          </h2>
          <Link
            href={newsPath(locale)}
            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-strong underline-offset-4 hover:underline"
          >
            {format(t.latestNews.seeAllCount, { n: total })}
            <span aria-hidden="true" className="directional-icon inline-block">
              →
            </span>
          </Link>
        </div>
        <p className="mt-3 max-w-[62ch] text-fg-muted" {...fallbackAttrs(intro, locale)}>
          {intro.text}
        </p>
        <ul className="mt-9 grid grid-cols-1 gap-x-8 gap-y-7 min-[901px]:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] min-[901px]:grid-rows-[auto_1fr]">
          <li className="min-[901px]:row-span-2">
            <NewsCard post={first} locale={locale} large priority />
          </li>
          {rest.map((post) => (
            <li key={post.id}>
              <NewsCard post={post} locale={locale} layout="side" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
