/**
 * Traductions éditoriales AR / HE versionnées dans `content/translations/`.
 *
 * Le français reste la source canonique : chaque traduction est rangée à côté d’un
 * instantané FR (`content/translations/source/`). L’application (migration de contenu ou
 * script local) vérifie que le FR en base est identique à l’instantané avant d’écrire une
 * locale cible ; sinon le document est ignoré (traduction à revoir), jamais forcé.
 *
 * Les textes riches suivent le découpage du job de traduction (`prepareLexical`) : un segment
 * par bloc, balises `<x id="n">…</x>` quand un bloc contient plusieurs nœuds texte. La
 * structure Lexical (blocs, médias, galeries, embeds, formats) est recopiée du FR.
 */
import { isLexicalState, prepareLexical, type LexicalState } from './lexical'

export const editorialLocales = ['ar', 'he'] as const
export type EditorialLocale = (typeof editorialLocales)[number]

type Text = string | null

/** Champs simples localisés : clé JSON → colonne SQL de la table `<collection>_locales`. */
export const postColumns = {
  title: 'title',
  excerpt: 'excerpt',
  location: 'location',
  credits: 'credits',
  seoMetaTitle: 'seo_meta_title',
  seoMetaDescription: 'seo_meta_description',
  ogTitle: 'open_graph_og_title',
  ogDescription: 'open_graph_og_description',
} as const

export const projectColumns = {
  name: 'name',
  description: 'description',
  definition: 'definition',
  familyLabel: 'family_label',
  factsFrequency: 'facts_frequency',
  factsAudience: 'facts_audience',
  factsProgramme: 'facts_programme',
  courseDetailsLevel: 'course_details_level',
  courseDetailsSchedule: 'course_details_schedule',
  seoMetaTitle: 'seo_meta_title',
  seoMetaDescription: 'seo_meta_description',
} as const

/** Tableaux d’actualité : clé JSON → table des locales + sous-champs (clé JSON → colonne). */
export const postArrays = {
  contributors: { table: 'posts_contributors_locales', columns: { role: 'role' } },
} as const

/** Tableaux de projet : clé JSON → table des locales + sous-champs (clé JSON → colonne). */
export const projectArrays = {
  factsPlaces: {
    table: 'projects_facts_places_locales',
    columns: { name: 'name', city: 'city' },
  },
  milestones: {
    table: 'projects_milestones_locales',
    columns: { title: 'title', summary: 'summary', place: 'place' },
  },
  keyFigures: { table: 'projects_key_figures_locales', columns: { label: 'label' } },
  sources: { table: 'projects_sources_locales', columns: { title: 'title' } },
  publications: { table: 'projects_publications_locales', columns: { title: 'title' } },
  partners: {
    table: 'projects_partners_locales',
    columns: { role: 'role', period: 'period' },
  },
  attachments: {
    table: 'projects_attachments_locales',
    columns: { title: 'title', description: 'description' },
  },
} as const

export const siteSettingsColumns = {
  contactOfficeAddress: 'contact_office_address',
  homeMetaTitle: 'home_meta_title',
  homeMetaDescription: 'home_meta_description',
  newsMetaTitle: 'news_meta_title',
  newsMetaDescription: 'news_meta_description',
} as const

export type PostEntry = {
  id: number
  slug: string
  fields: Record<keyof typeof postColumns, Text>
  richContent: string[]
  arrays?: Partial<Record<keyof typeof postArrays, Record<string, Record<string, Text>>>>
}

export type ProjectEntry = {
  id: number
  slug: string
  fields: Record<keyof typeof projectColumns, Text>
  body: string[]
  arrays: Partial<Record<keyof typeof projectArrays, Record<string, Record<string, Text>>>>
}

export type MediaEntries = Record<string, { alt: Text; caption: Text }>
export type PartnerEntries = Record<string, { name: Text }>
export type SiteSettingsEntry = Record<keyof typeof siteSettingsColumns, Text>

/** Segments FR d’un état Lexical (vide si le champ n’est pas un état Lexical). */
export function lexicalSegments(state: unknown): string[] {
  return isLexicalState(state) ? prepareLexical(state).segments : []
}

const TAG = /<x id="(\d+)">/g

/** Identifiants de balises d’un segment, dans l’ordre. */
export function segmentTags(segment: string): string[] {
  return [...segment.matchAll(TAG)].map((m) => m[1])
}

/**
 * Construit l’état Lexical traduit à partir de l’état FR et des segments cibles, puis
 * oriente les blocs de texte en RTL (`direction`, déjà présent dans le schéma Lexical).
 */
export function buildTranslatedLexical(
  source: LexicalState,
  translated: string[],
  dir: 'ltr' | 'rtl',
): LexicalState {
  const built = prepareLexical(source).build(translated)
  const orient = (node: Record<string, unknown>) => {
    if ('direction' in node && node.type !== 'text') node.direction = dir
    const children = node.children
    if (Array.isArray(children)) for (const child of children) orient(child)
  }
  orient(built.root as Record<string, unknown>)
  return built
}

/** Écarts entre segments FR et segments cibles (nombre, balises). Vide = cohérent. */
export function segmentProblems(source: string[], target: string[]): string[] {
  const problems: string[] = []
  if (source.length !== target.length) {
    problems.push(`segments : ${target.length} pour ${source.length} en FR`)
    return problems
  }
  source.forEach((fr, i) => {
    const t = target[i]
    if (typeof t !== 'string' || !t.trim()) problems.push(`segment ${i} vide`)
    else if (segmentTags(fr).join(',') !== segmentTags(t).join(','))
      problems.push(`segment ${i} : balises <x> différentes du FR`)
  })
  return problems
}

/** Champ cible cohérent avec le FR : vide si et seulement si le FR est vide. */
export function fieldProblem(key: string, fr: Text, target: Text): string | null {
  const frEmpty = !fr || !fr.trim()
  const targetEmpty = !target || !target.trim()
  if (frEmpty && !targetEmpty) return `${key} : texte cible sans source FR`
  if (!frEmpty && targetEmpty) return `${key} : traduction manquante`
  return null
}
