/**
 * Construction des URLs publiques localisées.
 *
 * Arborescence interne Next.js : `/[locale]/actualites/[slug]`.
 * URLs publiques :
 *   FR  /             /actualites            /actualites/<slug>
 *   EN  /en           /en/news               /en/news/<slug>
 *   AR  /ar           /ar/actualites         /ar/actualites/<slug>
 *   HE  /he           /he/actualites         /he/actualites/<slug>
 *
 * Le français n’a pas de préfixe. Le slug est partagé entre locales (V1).
 *
 * TODO(AJM): convention de segment pour AR/HE. En attendant validation, le segment
 * source `actualites` est conservé (aucune traduction de segment n’est inventée).
 * Module pur : utilisé par `proxy.ts`.
 */
import { defaultLocale, type Locale } from './config'

/** Segment interne (nom du dossier Next.js). */
export const NEWS_INTERNAL_SEGMENT = 'actualites'

export const newsSegment: Record<Locale, string> = {
  fr: 'actualites',
  en: 'news',
  ar: 'actualites',
  he: 'actualites',
}

function prefix(locale: Locale): string {
  return locale === defaultLocale ? '' : `/${locale}`
}

export function homePath(locale: Locale): string {
  return locale === defaultLocale ? '/' : `/${locale}`
}

export function newsPath(
  locale: Locale,
  query?: { projet?: string | null; page?: number | null },
): string {
  const base = `${prefix(locale)}/${newsSegment[locale]}`
  const params = new URLSearchParams()
  if (query?.projet) params.set('projet', query.projet)
  if (query?.page && query.page > 1) params.set('page', String(query.page))
  const qs = params.toString()
  return qs ? `${base}?${qs}` : base
}

export function postPath(locale: Locale, slug: string): string {
  return `${prefix(locale)}/${newsSegment[locale]}/${encodeURIComponent(slug)}`
}

/** Ancres de la landing (identifiants de sections). */
export const homeSections = {
  association: 'association',
  projects: 'projets',
  press: 'presse',
  news: 'actualites',
  partners: 'partenaires',
  social: 'reseaux-sociaux',
  contact: 'contact',
} as const

export function homeAnchor(locale: Locale, section: keyof typeof homeSections): string {
  const home = homePath(locale)
  return `${home === '/' ? '' : home}/#${homeSections[section]}`
}

/**
 * Convertit un chemin public (sans préfixe de locale) en chemin interne.
 * Retourne `null` si le chemin utilise un segment qui n’est pas celui de la locale
 * (ex. `/en/actualites` → 404, la forme publique étant `/en/news`).
 */
export function toInternalPath(locale: Locale, publicRest: string): string | null {
  const segments = publicRest.split('/').filter(Boolean)
  if (segments.length === 0) return ''
  const [first, ...rest] = segments
  const publicSeg = newsSegment[locale]
  if (first === publicSeg) {
    return `/${[NEWS_INTERNAL_SEGMENT, ...rest].join('/')}`
  }
  if (first === NEWS_INTERNAL_SEGMENT && publicSeg !== NEWS_INTERNAL_SEGMENT) return null
  return `/${segments.join('/')}`
}
