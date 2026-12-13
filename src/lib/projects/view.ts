import { availableLocales } from '@/lib/data/availability'
import { getDictionary } from '@/lib/i18n'
import type { Locale } from '@/lib/i18n/config'
import { postPath } from '@/lib/i18n/routes'
import type { Post, Project } from '@/payload-types'

/**
 * Règles d’affichage des pages projet (fonctions pures, testées).
 */

export type ProjectLocaleState = {
  /** Langues où la page est servie : français + traductions relues, langues publiques (D4/D5). */
  available: Locale[]
  /** Langues publiques traduites mais pas encore relues (« en relecture »). */
  inReview: Locale[]
}

export function projectLocaleState(
  ref: { reviewed: Locale[]; translated: Locale[] } | null | undefined,
  shown: Locale[],
): ProjectLocaleState {
  const reviewed = new Set(ref?.reviewed ?? [])
  const translated = new Set(ref?.translated ?? [])
  return {
    available: shown.filter((l) => l === 'fr' || reviewed.has(l)),
    inReview: shown.filter((l) => l !== 'fr' && !reviewed.has(l) && translated.has(l)),
  }
}

/** Id d’une relation Payload (id brut ou document peuplé) ; `null` si la cible a été supprimée. */
export function relationId(value: number | { id: number } | null | undefined): number | null {
  if (typeof value === 'number') return value
  return value && typeof value === 'object' ? value.id : null
}

/** Chemin public d’un article lié : langue de la page si l’article y est public, sinon français. */
export function linkedPostPath(post: unknown, locale: Locale): string | null {
  if (typeof post !== 'object' || post === null || !('slug' in post)) return null
  const p = post as Post
  const locales = availableLocales(p)
  if (locales.length === 0) return null
  return postPath(locales.includes(locale) ? locale : 'fr', p.slug)
}

type Milestone = NonNullable<Project['milestones']>[number]

/** Étapes par ordre chronologique (date de début). */
export function sortedMilestones(project: Pick<Project, 'milestones'>): Milestone[] {
  return [...(project.milestones ?? [])].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )
}

/** Une étape à venir existe-t-elle déjà (fin, sinon début, après `now`) ? */
export function hasUpcomingMilestone(milestones: Milestone[], now: Date): boolean {
  return milestones.some((m) => new Date(m.endDate ?? m.date).getTime() >= now.getTime())
}

/** Villes des lieux du projet, sans doublon, dans l’ordre de saisie. */
export function projectCities(project: Pick<Project, 'facts'>): string[] {
  const names = (project.facts?.places ?? [])
    .map((p) => (p.city || p.name || '').trim())
    .filter(Boolean)
  return [...new Set(names)]
}

/** Lien externe http(s) uniquement (jamais `javascript:` ni chemin relatif douteux). */
export function isExternalUrl(value: string | null | undefined): value is string {
  return typeof value === 'string' && /^https?:\/\/\S+$/i.test(value)
}

/**
 * Cible d’un lien de source : URL externe, ancre interne (`#etapes`) ou chemin du site.
 * Toute autre valeur est ignorée.
 */
export function safeHref(value: string | null | undefined): string | null {
  if (!value) return null
  if (isExternalUrl(value)) return value
  if (/^#[A-Za-z][\w-]*$/.test(value)) return value
  if (/^\/(?!\/)[\w\-./%]*$/.test(value)) return value
  return null
}

/** Lien « contact » pré-rempli (D15) : sujet du formulaire et projet concerné. */
export function contactHref(
  home: string,
  subject: 'general' | 'partnership',
  projectSlug: string,
): string {
  const query = new URLSearchParams({ sujet: subject, projet: projectSlug })
  return `${home}?${query.toString()}#contact`
}

/**
 * Libellé de famille : `familyLabel` saisi, sinon déduit de `schemaType` (§4.1) —
 * « Programme », « Série d’événements », « Cours ».
 */
export function projectFamilyLabel(
  project: Pick<Project, 'familyLabel'> & Partial<Pick<Project, 'schemaType'>>,
  locale: Locale,
): string | null {
  const own = project.familyLabel?.trim()
  if (own) return own
  return project.schemaType ? getDictionary(locale).projectPage.families[project.schemaType] : null
}
