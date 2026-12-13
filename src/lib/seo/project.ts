import { META_DESCRIPTION_MAX, META_TITLE_MAX } from '@/lib/projects/options'
import { projectFamilyLabel } from '@/lib/projects/view'
import type { Locale } from '@/lib/i18n/config'
import { publicLocales } from '@/lib/i18n/public'
import type { Project } from '@/payload-types'

/**
 * Métadonnées d’une page projet (D-06 §6.1). Fonctions pures : le gabarit (Phase 2) les
 * passe à `buildMetadata`.
 */

const BRAND = 'AJM'

const clean = (value: string | null | undefined) => value?.replace(/\s+/g, ' ').trim() ?? ''

/**
 * Coupe sur un mot, ellipse comprise dans la limite. Texte inchangé s’il tient déjà.
 */
export function truncateOnWord(value: string, max: number): string {
  const text = clean(value)
  if (text.length <= max) return text
  const room = text.slice(0, max - 1)
  const cut = room.lastIndexOf(' ')
  const head = (cut > max * 0.5 ? room.slice(0, cut) : room).replace(/[\s,;:.–—-]+$/u, '')
  return `${head}…`
}

/** Séparateur titre / complément : espace avant les deux-points en français seulement. */
const colon = (locale: Locale) => (locale === 'fr' ? ' : ' : ': ')

/**
 * Titre : `seo.metaTitle`, sinon « {nom} : {famille} | AJM », réduit à « {nom} | AJM » si la
 * forme longue dépasse 60 caractères. Aucun complément n’est inventé : la famille vient du champ
 * `familyLabel` (localisé, repli français), sinon du libellé de `schemaType` (§4.1).
 */
export function projectMetaTitle(
  project: Pick<Project, 'name' | 'familyLabel' | 'seo'> & Partial<Pick<Project, 'schemaType'>>,
  locale: Locale,
): string {
  const custom = clean(project.seo?.metaTitle)
  if (custom) return truncateOnWord(custom, META_TITLE_MAX)
  const name = clean(project.name)
  const family = clean(projectFamilyLabel(project, locale))
  const suffix = ` | ${BRAND}`
  if (family) {
    const long = `${name}${colon(locale)}${family}${suffix}`
    if (long.length <= META_TITLE_MAX) return long
  }
  return `${truncateOnWord(name, META_TITLE_MAX - suffix.length)}${suffix}`
}

/** Description : `seo.metaDescription`, sinon début de la définition (puis du texte des cartes). */
export function projectMetaDescription(
  project: Pick<Project, 'definition' | 'description' | 'seo'>,
): string | null {
  const source =
    clean(project.seo?.metaDescription) || clean(project.definition) || clean(project.description)
  return source ? truncateOnWord(source, META_DESCRIPTION_MAX) : null
}

/** Statut d’indexation par langue, tel que lu avec `locale: 'all'`. */
export type LocalizedIndexStatus =
  Partial<Record<Locale, Project['indexStatus']>> | null | undefined

/**
 * Langues où la page projet est indexable : statut calculé `index` (grille de complétude,
 * relecture comprise) et langue publique (D5). Hreflang et sitemap ne visent que celles-ci.
 */
export function projectIndexableLocales(
  status: LocalizedIndexStatus,
  options: { active?: boolean | null; reviewed?: readonly Locale[] } = {},
): Locale[] {
  if (options.active === false || !status) return []
  // Garde-fou : hors français, une langue n’est indexable que relue (la page n’est servie
  // qu’à cette condition, D4) — jamais de hreflang ni d’entrée de sitemap vers une 404.
  const reviewed = options.reviewed
  return publicLocales().filter(
    (locale) =>
      status[locale] === 'index' && (!reviewed || locale === 'fr' || reviewed.includes(locale)),
  )
}
