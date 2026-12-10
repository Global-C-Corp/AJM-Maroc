import Link from 'next/link'

import { NewsCard } from '@/components/news/NewsCard'
import type { RelatedPost } from '@/lib/data/queries'
import { getDictionary, type Locale } from '@/lib/i18n'
import { newsPath } from '@/lib/i18n/routes'

/** « À lire aussi » : même projet → relations explicites → plus récentes, avec la raison. */
export function RelatedPosts({ posts, locale }: { posts: RelatedPost[]; locale: Locale }) {
  const t = getDictionary(locale)
  const why = {
    project: t.article.whySameProject,
    picked: t.article.whyPicked,
    recent: t.article.whyRecent,
  }
  return (
    <section
      aria-labelledby={posts.length ? 'related-title' : undefined}
      aria-label={posts.length ? undefined : t.latestNews.seeAll}
      className="bg-bg-subtle py-[clamp(52px,6vw,88px)]"
    >
      <div className="page-container">
        {posts.length ? (
          <>
            <h2
              id="related-title"
              className="text-[clamp(1.75rem,1.3rem+1.4vw,2.375rem)] leading-[1.1]"
            >
              {t.article.related}
            </h2>
            <ul className="mt-7 grid gap-6 min-[901px]:grid-cols-3">
              {posts.map((post) => (
                <li key={post.id}>
                  <NewsCard post={post} locale={locale} layout="boxed" why={why[post.reason]} />
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <p className={posts.length ? 'mt-7' : undefined}>
          <Link
            href={newsPath(locale)}
            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-strong underline-offset-4 hover:underline"
          >
            <span aria-hidden="true" className="directional-icon inline-block">
              ←
            </span>
            {t.latestNews.seeAll}
          </Link>
        </p>
      </div>
    </section>
  )
}
