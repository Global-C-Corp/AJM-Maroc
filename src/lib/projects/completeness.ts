/**
 * Grille d’indexation d’une page projet (décision D-06, §4.3).
 *
 * Fonction pure, sans dépendance Payload : elle reçoit le document du projet lu dans UNE locale
 * (sans repli sur le français) et quelques faits calculés ailleurs (articles publiés, date de la
 * dernière modification du texte source). Aucun seuil de mots sur le corps : seuls des critères
 * de complétude et de preuve.
 */

import type { Locale } from '@/lib/i18n/config'

import { DEFINITION_WORDS, type IndexOverride, type ProjectSchemaType } from './options'

export type CriterionId = 'identity' | 'evidence' | 'originalValue' | 'entity' | 'language'
export type Criterion = { id: CriterionId; ok: boolean; missing: string[] }
export type Completeness = {
  indexable: boolean
  criteria: Criterion[]
  /** Motif du résultat final quand un forçage s’applique. */
  override?: 'force-noindex' | 'force-index' | 'force-index-refused' | 'force-index-language'
}

type Id = number | string
type Relation = Id | { id: Id } | null | undefined

/** Sous-ensemble structurel du document Payload `projects` utile à la grille. */
export type ProjectCompletenessInput = {
  name?: string | null
  slug?: string | null
  schemaType?: ProjectSchemaType | string | null
  definition?: string | null
  body?: unknown
  facts?: { places?: ReadonlyArray<{ name?: string | null }> | null } | null
  milestones?: ReadonlyArray<{
    date?: string | null
    post?: Relation
    sourceUrl?: string | null
  }> | null
  keyFigures?: ReadonlyArray<{
    value?: string | null
    sourceUrl?: string | null
    sourceName?: string | null
    sourceDate?: string | null
  }> | null
  sources?: ReadonlyArray<{ url?: string | null }> | null
  editorialChecks?: { originalValueConfirmed?: boolean | null } | null
  review?: { reviewedAt?: string | null } | null
  indexOverride?: IndexOverride | string | null
  overrideReason?: string | null
}

export type CompletenessContext = {
  locale: Locale
  sourceLocale: 'fr'
  /** Articles publics dans cette locale rattachés au projet. */
  publishedPostCount: number
  /** Identifiants des articles publics dans cette locale (preuve des étapes). */
  publishedPostIds?: ReadonlyArray<Id>
  /** Dernière modification du texte source FR (traductions obsolètes au-delà). */
  sourceUpdatedAt?: string | null
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const filled = (value: string | null | undefined): value is string =>
  typeof value === 'string' && value.trim().length > 0

const relationId = (value: Relation): Id | null =>
  value === null || value === undefined ? null : typeof value === 'object' ? value.id : value

/**
 * Nombre de mots : jetons séparés par des espaces ou des apostrophes (« l’Association » = 2),
 * contenant au moins une lettre ou un chiffre (la ponctuation isolée ne compte pas).
 */
export function countWords(text: string | null | undefined): number {
  if (!text) return 0
  return text
    .trim()
    .split(/[\s'’]+/)
    .filter((token) => /[\p{L}\p{N}]/u.test(token)).length
}

type LexicalNode = { type?: string; tag?: string; children?: LexicalNode[] }

/** Nombre de titres H2 dans un état Lexical. */
export function countH2(body: unknown): number {
  const root = (body as { root?: LexicalNode } | null | undefined)?.root
  if (!root) return 0
  let count = 0
  const walk = (node: LexicalNode) => {
    if (node.type === 'heading' && node.tag === 'h2') count += 1
    node.children?.forEach(walk)
  }
  walk(root)
  return count
}

function criterion(id: CriterionId, missing: string[]): Criterion {
  return { id, ok: missing.length === 0, missing }
}

export function evaluateProjectCompleteness(
  project: ProjectCompletenessInput,
  ctx: CompletenessContext,
): Completeness {
  // 1. Identité : nom, définition directe autonome (40–70 mots), slug valide.
  const identity: string[] = []
  if (!filled(project.name)) identity.push('Nom du projet')
  const words = countWords(project.definition)
  if (!filled(project.definition)) identity.push('Définition')
  else if (words < DEFINITION_WORDS.min || words > DEFINITION_WORDS.max)
    identity.push(
      `Définition : ${words} mots (attendu ${DEFINITION_WORDS.min}–${DEFINITION_WORDS.max})`,
    )
  if (!filled(project.slug) || !SLUG_PATTERN.test(project.slug)) identity.push('Slug valide')

  // 2. Preuves : étape datée et sourcée, chiffres sourcés, sources, lieux si série / cours.
  const evidence: string[] = []
  const published = new Set((ctx.publishedPostIds ?? []).map(String))
  const provenMilestone = (project.milestones ?? []).some((m) => {
    if (!filled(m.date)) return false
    const post = relationId(m.post)
    return (post !== null && published.has(String(post))) || filled(m.sourceUrl)
  })
  if (!provenMilestone)
    evidence.push('Au moins une étape datée liée à un article publié ou à une source')
  const unsourced = (project.keyFigures ?? []).filter(
    (k) => !filled(k.sourceUrl) || !filled(k.sourceName) || !filled(k.sourceDate),
  )
  if (unsourced.length)
    evidence.push(`${unsourced.length} chiffre(s) clé(s) sans source complète (URL, nom, date)`)
  if (!(project.sources ?? []).some((s) => filled(s.url)))
    evidence.push('Au moins une source dans « Sources et références »')
  if (
    (project.schemaType === 'EventSeries' || project.schemaType === 'Course') &&
    !(project.facts?.places ?? []).some((p) => filled(p.name))
  )
    evidence.push('Lieux (obligatoires pour une série d’événements ou un cours)')

  // 3. Valeur propre : validation AJM + corps structuré (au moins un H2).
  const originalValue: string[] = []
  if (project.editorialChecks?.originalValueConfirmed !== true)
    originalValue.push('Case « valeur propre AJM » cochée par AJM')
  if (countH2(project.body) < 1) originalValue.push('Contenu : au moins un intertitre H2')

  // 4. Entité : au moins un article publié rattaché au projet dans cette langue.
  const entity: string[] = []
  if (ctx.publishedPostCount < 1) entity.push('Au moins un article publié rattaché au projet')

  // 5. Langue : relecture humaine ; hors FR, relecture postérieure à la dernière modif FR.
  const language: string[] = []
  const reviewedAt = project.review?.reviewedAt
  if (!filled(reviewedAt)) language.push('Relecture humaine de cette langue (date)')
  else if (
    ctx.locale !== ctx.sourceLocale &&
    filled(ctx.sourceUpdatedAt) &&
    new Date(reviewedAt).getTime() < new Date(ctx.sourceUpdatedAt).getTime()
  )
    language.push('Traduction obsolète : relue avant la dernière modification du français')

  const criteria = [
    criterion('identity', identity),
    criterion('evidence', evidence),
    criterion('originalValue', originalValue),
    criterion('entity', entity),
    criterion('language', language),
  ]
  const complete = criteria.every((c) => c.ok)

  if (project.indexOverride === 'force-noindex')
    return { indexable: false, criteria, override: 'force-noindex' }
  if (project.indexOverride === 'force-index') {
    if (!filled(project.overrideReason))
      return { indexable: complete, criteria, override: 'force-index-refused' }
    // Le forçage ne lève jamais le critère de langue d’une traduction : une traduction non
    // relue (ou relue avant la dernière modification du français) n’est jamais indexée (§10).
    if (ctx.locale !== ctx.sourceLocale && language.length)
      return { indexable: false, criteria, override: 'force-index-language' }
    return { indexable: true, criteria, override: 'force-index' }
  }
  return { indexable: complete, criteria }
}
