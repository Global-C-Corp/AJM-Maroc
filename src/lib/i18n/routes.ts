/**
 * Construction des URLs publiques localisées (barre finale partout — décision D3).
 *
 * Arborescence interne Next.js : `/[locale]/actualites/…`, `/[locale]/projets/…`.
 * URLs publiques :
 *   FR  /       /actualites/   /actualites/page/2/   /actualites/<slug>/   /projets/   /projets/<slug>/
 *   EN  /en/    /en/news/      /en/news/page/2/      /en/news/<slug>/      /en/projects/  /en/projects/<slug>/
 *   AR  /ar/    /ar/actualites/ …                                          /ar/projets/ …
 *   HE  /he/    /he/actualites/ …                                          /he/projets/ …
 *
 * Le français n’a pas de préfixe. Le slug est partagé entre locales (V1).
 * Filtre par projet : `/actualites/?projet=<slug>` (réécrit par le proxy vers une route interne,
 * `noindex`). Les fichiers (`/llms.txt`) n’ont pas de barre finale.
 *
 * TODO(AJM): convention de segment pour AR/HE. En attendant validation, les segments sources
 * (`actualites`, `projets`) sont conservés (aucune traduction de segment n’est inventée).
 * Module pur : utilisé par `proxy.ts`.
 */
import { defaultLocale, type Locale } from './config'

/** Segments internes (noms des dossiers Next.js). */
export const NEWS_INTERNAL_SEGMENT = 'actualites'
export const PROJECTS_INTERNAL_SEGMENT = 'projets'
/** Sous-routes internes de l’archive, jamais exposées telles quelles. */
export const NEWS_PAGE_SEGMENT = 'page'
export const NEWS_FILTER_INTERNAL_SEGMENT = 'filtre'

export const newsSegment: Record<Locale, string> = {
  fr: 'actualites',
  en: 'news',
  ar: 'actualites',
  he: 'actualites',
}

export const projectsSegment: Record<Locale, string> = {
  fr: 'projets',
  en: 'projects',
  ar: 'projets',
  he: 'projets',
}

function prefix(locale: Locale): string {
  return locale === defaultLocale ? '' : `/${locale}`
}

export function homePath(locale: Locale): string {
  return locale === defaultLocale ? '/' : `/${locale}/`
}

/** Archive ; `projet` = filtre UX (query string, `noindex`). */
export function newsPath(locale: Locale, query?: { projet?: string | null }): string {
  const base = `${prefix(locale)}/${newsSegment[locale]}/`
  return query?.projet ? `${base}?projet=${encodeURIComponent(query.projet)}` : base
}

/** Page `n` de l’archive (la page 1 est l’archive elle-même). */
export function newsPagePath(locale: Locale, page: number): string {
  if (page <= 1) return newsPath(locale)
  return `${prefix(locale)}/${newsSegment[locale]}/${NEWS_PAGE_SEGMENT}/${page}/`
}

export function postPath(locale: Locale, slug: string): string {
  return `${prefix(locale)}/${newsSegment[locale]}/${encodeURIComponent(slug)}/`
}

export function projectsPath(locale: Locale): string {
  return `${prefix(locale)}/${projectsSegment[locale]}/`
}

export function projectPath(locale: Locale, slug: string): string {
  return `${prefix(locale)}/${projectsSegment[locale]}/${encodeURIComponent(slug)}/`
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
  return `${homePath(locale)}#${homeSections[section]}`
}

/**
 * Convertit un chemin public (sans préfixe de locale) en chemin interne.
 * Retourne `null` (→ 404) si le chemin utilise un segment qui n’est pas celui de la locale
 * (ex. `/en/actualites/` : la forme publique est `/en/news/`) ou une sous-route interne de
 * l’archive (`filtre`).
 */
export function toInternalPath(locale: Locale, publicRest: string): string | null {
  const segments = publicRest.split('/').filter(Boolean)
  if (segments.length === 0) return ''
  const [first, ...rest] = segments
  const sections: Array<[publicSeg: string, internal: string]> = [
    [newsSegment[locale], NEWS_INTERNAL_SEGMENT],
    [projectsSegment[locale], PROJECTS_INTERNAL_SEGMENT],
  ]
  for (const [publicSeg, internal] of sections) {
    if (first === publicSeg) {
      if (internal === NEWS_INTERNAL_SEGMENT && rest[0] === NEWS_FILTER_INTERNAL_SEGMENT)
        return null
      return `/${[internal, ...rest].join('/')}`
    }
    if (first === internal && publicSeg !== internal) return null
  }
  return `/${segments.join('/')}`
}
