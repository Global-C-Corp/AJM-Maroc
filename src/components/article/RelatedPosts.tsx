import { NewsCard } from '@/components/news/NewsCard'
import type { PostCard } from '@/lib/data/queries'
import { getDictionary, type Locale } from '@/lib/i18n'

/** Publications liées (même projet → relations explicites → plus récentes). */
export function RelatedPosts({ posts, locale }: { posts: PostCard[]; locale: Locale }) {
  if (!posts.length) return null
  const t = getDictionary(locale)
  return (
    <section aria-labelledby="related-title" className="bg-bg-muted section-pad">
      <div className="page-container">
        <h2 id="related-title" className="text-h2 text-deep">
          {t.article.related}
        </h2>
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
