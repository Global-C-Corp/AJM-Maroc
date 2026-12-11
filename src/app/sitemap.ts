import type { MetadataRoute } from 'next'

import { archiveLocales } from '@/lib/data/archive'
import { getAllPostRefs, indexableLocales } from '@/lib/data/queries'
import { absoluteUrl } from '@/lib/data/media'
import { localeMeta, type Locale } from '@/lib/i18n/config'
import { publicLocales } from '@/lib/i18n/public'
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
  const [posts, archives_] = await Promise.all([getAllPostRefs(), archiveLocales()])
  const locales = publicLocales()
  const latest = posts[0]?.updatedAt ? new Date(posts[0].updatedAt) : undefined

  const homes = Object.fromEntries(locales.map((l) => [l, homePath(l)]))
  const archives = Object.fromEntries(archives_.map((l) => [l, newsPath(l)]))

  const entries: MetadataRoute.Sitemap = [
    ...locales.map((l) => ({
      url: absoluteUrl(homePath(l)),
      lastModified: latest,
      changeFrequency: 'weekly' as const,
      priority: l === 'fr' ? 1 : 0.8,
      alternates: { languages: languages(homes) },
    })),
    ...archives_.map((l) => ({
      url: absoluteUrl(newsPath(l)),
      lastModified: latest,
      changeFrequency: 'daily' as const,
      priority: 0.8,
      alternates: { languages: languages(archives) },
    })),
  ]

  // Articles : langues indexables seulement (relues, à jour, sans « noIndex » — D4/D5).
  for (const post of posts) {
    const indexable = indexableLocales(post)
    const paths = Object.fromEntries(indexable.map((l) => [l, postPath(l, post.slug)]))
    for (const l of indexable) {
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
