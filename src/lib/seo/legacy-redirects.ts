import { isPublicLocale } from '@/lib/i18n/public'
import { homePath, newsPath, newsSegment, postPath, projectsSegment } from '@/lib/i18n/routes'

/**
 * Anciens permaliens publics (D-06 §7). Table versionnée, une entrée par ancienne URL, sans chaîne :
 * chaque cible est une URL finale (barre finale comprise).
 *
 * Source : `tests/fixtures/legacy-permalinks.json` (35 permaliens : 18 FR, 17 EN). Le test
 * `tests/unit/legacy-redirects.test.ts` parcourt tout l’inventaire et vérifie statut et destination.
 */

/** Articles FR (§7.1) : même slug sous `/actualites/`. */
export const legacyFrenchPosts: ReadonlyArray<{ id: number; slug: string }> = [
  { id: 2042, slug: 'juin-2016-le-maroc-aujourdhui-et-demain' },
  { id: 2014, slug: 'juin-2018-le-maroc-aujourdhui-et-demain' },
  { id: 2022, slug: '2017-le-maroc-en-mouvement-montreal' },
  { id: 2008, slug: '2018-le-maroc-en-mouvement-seville' },
  { id: 2001, slug: '2019-le-maroc-en-mouvement-londres' },
  { id: 1992, slug: '2019-le-maroc-en-mouvement-almeria' },
  { id: 2285, slug: 'jewish-days-of-tangier' },
  { id: 2896, slug: 'la-3e-edition-des-jewish-days-of-tangier-2023' },
  { id: 2901, slug: 'journees-juives-dagadir' },
  { id: 1973, slug: '2021-2022-cooperation-universitaire-internationale' },
  { id: 4646, slug: 'des-etudiants-americains-simmergent-dans-la-culture-juive-marocaine' },
  { id: 1987, slug: '2021-partenariat-avec-le-ministere-de-leducation-nationale-au-maroc' },
  { id: 2623, slug: 'lycee-andre-malraux-visite-le-patrimoine-judeomarocain' },
  {
    id: 2737,
    slug: 'un-seminaire-diplomant-de-formation-le-judaisme-marocain-histoire-et-culture-au-profit-des-guides-touristiques-de-marrakech',
  },
  { id: 2858, slug: 'seminaire-de-formation' },
  { id: 5000, slug: 'renovation-de-la-synagogue-de-gourrama' },
  { id: 4542, slug: 'el-boustane-sepharadi' },
  { id: 2874, slug: 'noche-de-mimona' },
]

/**
 * Articles EN (§7.2). Le slug d’un article est commun à toutes les langues (§3.1) : l’ancienne
 * URL EN mène à la version anglaise de l’article français correspondant (`fr`, même date de
 * publication et titre traduit dans l’export). Sans `fr` : article vide ou supprimé → 410.
 */
export const legacyEnglishPosts: ReadonlyArray<{ id: number; slug: string; fr: number | null }> = [
  { id: 3268, slug: 'june-2016-morocco-today-and-tomorrow', fr: 2042 },
  { id: 3287, slug: 'june-2018-morocco-today-and-tomorrow', fr: 2014 },
  { id: 3275, slug: '2017-morocco-on-the-move-montreal', fr: 2022 },
  { id: 3307, slug: '2019-morocco-on-the-move-almeria', fr: 1992 },
  { id: 3263, slug: 'jewish-days-of-tangier-tangier-10-11-and-12-march-20221', fr: 2285 },
  { id: 3218, slug: 'the-3rd-jewish-days-of-tangier-2023', fr: 2896 },
  {
    id: 3212,
    slug: 'discover-the-agadir-jewish-days-to-celebrate-amazigh-judeo-moroccan-culture',
    fr: 2901,
  },
  { id: 3321, slug: '2021-2022-international-university-cooperation', fr: 1973 },
  { id: 4679, slug: 'american-students-immerse-themselves-in-moroccan-jewish-culture', fr: 4646 },
  { id: 3316, slug: '2021-partnership-with-the-moroccan-ministry-of-education', fr: 1987 },
  {
    id: 3251,
    slug: 'a-training-seminar-leading-to-a-diploma-in-moroccan-judaism-history-and-culture-for-tourist-guides-in-marrakech',
    fr: 2737,
  },
  {
    id: 3230,
    slug: 'the-a-j-m-strengthens-the-transmission-of-moroccan-jewish-culture-through-a-three-day-training-seminar-in-tangiers-and-asilah',
    fr: 2858,
  },
  {
    id: 5031,
    slug: 'renovation-of-the-gourrama-synagogue-first-phase-completed-a-call-to-remember',
    fr: 5000,
  },
  { id: 3243, slug: 'noche-de-mimona-2', fr: 2874 },
  // Articles EN vides dans l’export → 410.
  { id: 3302, slug: '2019-morocco-on-the-move-london', fr: null },
  { id: 4354, slug: '2019-morocco-on-the-move-almeria-2', fr: null },
  // Article mis à la corbeille (`__trashed`) → 410, sauf décision contraire d’AJM.
  { id: 3256, slug: '__trashed', fr: null },
]

export type LegacyMatch =
  { status: 301; location: string; keepSearch: boolean } | { status: 410; lang: 'fr' | 'en' }

const frenchById = new Map(legacyFrenchPosts.map((p) => [p.id, p]))

/**
 * Anglais public (D5) : version EN ; sinon l’article français. Tant que la traduction EN n’est pas
 * relue, la page EN renvoie elle-même une redirection temporaire vers l’original français : la
 * cible n’est jamais une 404, et la 301 reste juste une fois la traduction publiée.
 */
const englishTarget = (frSlug: string) =>
  isPublicLocale('en') ? postPath('en', frSlug) : postPath('fr', frSlug)

function postMatch(id: number, keepSearch: boolean): LegacyMatch | null {
  const fr = frenchById.get(id)
  if (fr) return { status: 301, location: postPath('fr', fr.slug), keepSearch }
  const en = legacyEnglishPosts.find((p) => p.id === id)
  if (!en) return null
  const target = en.fr === null ? undefined : frenchById.get(en.fr)
  if (!target) return { status: 410, lang: 'en' }
  return { status: 301, location: englishTarget(target.slug), keepSearch }
}

const byPath = new Map<string, number>([
  ...legacyFrenchPosts.map((p): [string, number] => [`/${p.slug}/`, p.id]),
  ...legacyEnglishPosts.map((p): [string, number] => [`/en/${p.slug}/`, p.id]),
])

/** Segments des routes actuelles : jamais traités comme d’anciennes archives. */
const currentSegments = new Set<string>([
  ...Object.values(newsSegment),
  ...Object.values(projectsSegment),
])

const ARCHIVE_PREFIXES = new Set(['category', 'tag', 'author'])
const YEAR = /^(201[6-9]|202[0-6])$/

/**
 * Archives historiques (§7.3) : catégories (dont « Non classé »), étiquettes, auteurs, archives
 * datées 2016–2026, flux, pagination `/page/<n>/` → archive des actualités. Non reproduites.
 */
function isLegacyArchive(segments: string[]): boolean {
  const [first, second] = segments
  if (!first || currentSegments.has(first)) return false
  if (ARCHIVE_PREFIXES.has(first) || YEAR.test(first)) return true
  if (first === 'page' && /^\d+$/.test(second ?? '')) return true
  if (first === 'feed' || first === 'comments') return true
  return segments[segments.length - 1] === 'feed'
}

/**
 * Ancienne URL → redirection 301 (cible finale) ou 410. `null` : URL non concernée.
 * Le chemin est comparé sans tenir compte de la casse ni de la barre finale.
 */
export function matchLegacy(pathname: string, searchParams?: URLSearchParams): LegacyMatch | null {
  const lower = pathname.toLowerCase()
  const normalized = lower.endsWith('/') ? lower : `${lower}/`
  // Le préfixe FR est un alias : traiter les anciennes URL avant le 308 du proxy.
  const path = normalized.startsWith('/fr/') ? normalized.slice(3) : normalized

  // Liens courts historiques (y compris les variantes localisées) : seuls les ID connus.
  if (path === '/' || path === '/en/') {
    const p = searchParams?.get('p')
    return p && /^\d+$/.test(p) ? postMatch(Number(p), false) : null
  }

  // Anciennes pages et représentations historiques retrouvées dans les résultats de recherche.
  // Ne pas conserver les paramètres de pagination/filtrage obsolètes.
  if (path === '/en/our-activities/') {
    return {
      status: 301,
      location: newsPath(isPublicLocale('en') ? 'en' : 'fr'),
      keepSearch: false,
    }
  }
  if (path === '/embed/' || path === '/en/embed/') {
    const locale = path.startsWith('/en/') && isPublicLocale('en') ? 'en' : 'fr'
    return { status: 301, location: homePath(locale), keepSearch: false }
  }

  // Un embed d'article n'est résolu que si son permalien est dans l'inventaire.
  const postPermalink = path.endsWith('/embed/') ? path.slice(0, -'embed/'.length) : path
  const id = byPath.get(postPermalink)
  if (id !== undefined) return postMatch(id, true)

  const segments = path.split('/').filter(Boolean)
  // Aucune ancienne route historiques AR/HE : laisser les routes modernes au proxy.
  if (segments[0] === 'ar' || segments[0] === 'he') return null
  const english = segments[0] === 'en'
  if (isLegacyArchive(english ? segments.slice(1) : segments)) {
    const location = english && isPublicLocale('en') ? newsPath('en') : newsPath('fr')
    return { status: 301, location, keepSearch: false }
  }
  return null
}

/** Page 410 minimale (aucune donnée, aucun script) : contenu retiré définitivement. */
export function goneHtml(lang: 'fr' | 'en'): string {
  const fr = lang === 'fr'
  const title = fr ? 'Contenu supprimé' : 'Content removed'
  const text = fr
    ? 'Cette page a été retirée définitivement.'
    : 'This page has been permanently removed.'
  const link = fr ? 'Voir les actualités' : 'See the news'
  const href = fr || !isPublicLocale('en') ? newsPath('fr') : newsPath('en')
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} — AJM</title></head><body style="font-family:system-ui,sans-serif;max-width:40rem;margin:4rem auto;padding:0 1rem;color:#1f2937"><h1>${title}</h1><p>${text}</p><p><a href="${href}">${link}</a></p></body></html>`
}
