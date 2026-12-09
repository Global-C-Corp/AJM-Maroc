import { NewsCard } from '@/components/news/NewsCard'
import { AJMButtonLink } from '@/components/ui/Button'
import type { PostCard } from '@/lib/data/queries'
import { getDictionary, type Locale } from '@/lib/i18n'
import { homeSections, newsPath } from '@/lib/i18n/routes'

export function LatestPosts({ posts, locale }: { posts: PostCard[]; locale: Locale }) {
  if (!posts.length) return null
  const t = getDictionary(locale)
  return (
    <section
      id={homeSections.news}
      aria-labelledby="latest-title"
      className="bg-bg-muted section-pad"
    >
      <div className="page-container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="latest-title" className="text-h2 text-deep">
            {t.latestNews.heading}
          </h2>
          <AJMButtonLink href={newsPath(locale)} variant="secondary" arrow>
            {t.latestNews.seeAll}
          </AJMButtonLink>
        </div>
        <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.id}>
              <NewsCard post={post} locale={locale} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
