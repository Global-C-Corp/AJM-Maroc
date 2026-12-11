import type { Where } from 'payload'

import { targetLocales, type Locale } from '@/lib/i18n/config'
import type { Post } from '@/payload-types'

/** Une publication est disponible dans une locale si elle est publiée ET traduite (statut ≠ erreur). */
export function availabilityWhere(locale: Locale): Where {
  const published: Where = { status: { equals: 'published' } }
  if (locale === 'fr') return published
  return {
    and: [
      published,
      { [`translations.${locale}.translatedAt`]: { exists: true } },
      { [`translations.${locale}.status`]: { not_equals: 'error' } },
    ],
  }
}

/**
 * Règle D-06 : une publication n’est publique dans une locale cible qu’après relecture humaine
 * (`translations.<locale>.reviewedAt`). Le français (source) est public dès la publication.
 */
export function publicPostWhere(locale: Locale): Where {
  const published: Where = { status: { equals: 'published' } }
  if (locale === 'fr') return published
  return {
    and: [published, { [`translations.${locale}.reviewedAt`]: { exists: true } }],
  }
}

/** Locales dans lesquelles une publication est réellement disponible. */
export function availableLocales(post: Pick<Post, 'translations' | 'status'>): Locale[] {
  if (post.status !== 'published') return []
  const result: Locale[] = ['fr']
  for (const locale of targetLocales) {
    const t = post.translations?.[locale]
    if (t?.translatedAt && t.status !== 'error') result.push(locale)
  }
  return result
}
