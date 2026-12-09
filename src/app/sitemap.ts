import type { MetadataRoute } from 'next'

import { availableLocales, countPosts, getAllPostRefs } from '@/lib/data/queries'
import { absoluteUrl } from '@/lib/data/media'
import { localeMeta, locales, type Locale } from '@/lib/i18n/config'
import { homePath, newsPath, postPath } from '@/lib/i18n/routes'

/** Généré à la demande (données en cache, invalidées par les hooks Payload). Aucune URL `?projet=`. */
export const dynamic = 'force-dynamic'

/** Alternates hreflang, seulement s’il existe plusieurs versions linguistiques. */
function languages(paths: Partial<Record<Locale, string>>) {
  if (Object.keys(paths).length < 2) return undefined
  return Object.fromEntries(
    (Object.entries(paths) as Array<[Locale, string]>).map(([l, p]) => [
      localeMeta[l].hreflang,
      absoluteUrl(p),
    ]),
  )
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, counts] = await Promise.all([
    getAllPostRefs(),
    Promise.all(locales.map(async (l) => [l, l === 'fr' ? 1 : await countPosts(l)] as const)),
  ])
  const archiveLocales = counts.filter(([, n]) => n > 0).map(([l]) => l)
  const latest = posts[0]?.updatedAt ? new Date(posts[0].updatedAt) : undefined

  const homes = Object.fromEntries(locales.map((l) => [l, homePath(l)]))
  const archives = Object.fromEntries(archiveLocales.map((l) => [l, newsPath(l)]))

  const entries: MetadataRoute.Sitemap = [
    ...locales.map((l) => ({
      url: absoluteUrl(homePath(l)),
      lastModified: latest,
      changeFrequency: 'weekly' as const,
      priority: l === 'fr' ? 1 : 0.8,
      alternates: { languages: languages(homes) },
    })),
    ...archiveLocales.map((l) => ({
      url: absoluteUrl(newsPath(l)),
      lastModified: latest,
      changeFrequency: 'daily' as const,
      priority: 0.8,
      alternates: { languages: languages(archives) },
    })),
  ]

  for (const post of posts) {
    if (post.seo?.noIndex) continue
    const available = availableLocales(post)
    const paths = Object.fromEntries(available.map((l) => [l, postPath(l, post.slug)]))
    for (const l of available) {
      entries.push({
        url: absoluteUrl(postPath(l, post.slug)),
        lastModified: new Date(post.updatedAt),
        changeFrequency: 'monthly',
        priority: 0.6,
        alternates: { languages: languages(paths) },
      })
    }
  }
  return entries
}
