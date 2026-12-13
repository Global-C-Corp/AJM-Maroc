import type { Where } from 'payload'

import { targetLocales, type Locale } from '@/lib/i18n/config'
import { isPublicLocale } from '@/lib/i18n/public'
import type { Post } from '@/payload-types'

/**
 * Règle D-06 (D4) : une publication n’est publique dans une locale cible qu’après relecture
 * humaine (`translations.<locale>.reviewedAt`). Le français (source) est public dès la
 * publication. Une traduction automatique non relue n’est jamais servie.
 */
export function publicPostWhere(locale: Locale): Where {
  const published: Where = { status: { equals: 'published' } }
  if (locale === 'fr') return published
  return {
    and: [published, { [`translations.${locale}.reviewedAt`]: { exists: true } }],
  }
}

/** Filtre des listes publiques (alias historique). */
export const availabilityWhere = publicPostWhere

type AvailabilityFields = Pick<Post, 'translations' | 'status'> & {
  translationSourceUpdatedAt?: string | null
  seo?: Post['seo']
}

const reviewedAt = (post: AvailabilityFields, locale: Locale) =>
  locale === 'fr' ? null : (post.translations?.[locale]?.reviewedAt ?? null)

/** Locales publiques (D5) dans lesquelles la publication est servie : FR + traductions relues. */
export function availableLocales(post: AvailabilityFields): Locale[] {
  if (post.status !== 'published') return []
  const result: Locale[] = ['fr']
  for (const locale of targetLocales) {
    if (reviewedAt(post, locale) && isPublicLocale(locale)) result.push(locale)
  }
  return result
}

/**
 * Traduction relue avant la dernière modification du texte français : servie, mais `noindex`
 * et absente du sitemap / hreflang tant qu’elle n’est pas relue à nouveau.
 */
export function isOutdatedTranslation(post: AvailabilityFields, locale: Locale): boolean {
  const reviewed = reviewedAt(post, locale)
  const source = post.translationSourceUpdatedAt
  if (locale === 'fr' || !reviewed || !source) return false
  return new Date(reviewed).getTime() < new Date(source).getTime()
}

/** Locales indexables : disponibles, à jour, sans « noIndex » éditorial. */
export function indexableLocales(post: AvailabilityFields): Locale[] {
  if (post.seo?.noIndex) return []
  return availableLocales(post).filter((l) => !isOutdatedTranslation(post, l))
}
