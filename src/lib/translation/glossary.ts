/**
 * Glossaire de traduction AJM.
 *
 * Principes transmis au fournisseur (06_I18N_TRANSLATION_RTL.md) :
 * ne rien ajouter, ne rien supprimer, préserver noms propres, dates, lieux, liens et citations.
 *
 * `preserve: true`  → terme à conserver tel quel dans toutes les langues.
 * `translations`    → rendu imposé par langue (à valider par AJM).
 *
 * TODO(AJM): compléter avec les institutions, toponymes, termes judéo-marocains,
 * termes hébraïques et la terminologie académique validés par l’association.
 */
import type { TargetLocale } from '@/lib/i18n/config'

export type GlossaryEntry = {
  term: string
  preserve?: boolean
  translations?: Partial<Record<TargetLocale, string>>
  note?: string
}

export const glossary: GlossaryEntry[] = [
  { term: 'AJM', preserve: true, note: 'Sigle de l’association' },
  { term: 'Les Amis du Judaïsme Marocain', preserve: true, note: 'Nom officiel' },
  { term: 'MADEM', preserve: true, note: 'Projet « Le Maroc aujourd’hui et demain »' },
  { term: 'Jewish Days', preserve: true, note: 'Nom de projet' },
  { term: 'Mimouna', preserve: true },
  { term: 'Shabbat', preserve: true },
  { term: 'Soukkot', preserve: true },
]

export const translationPrinciples = [
  'Translate faithfully from French. Do not add or remove information.',
  'Preserve proper names, dates, places, URLs, quotations and numbers.',
  'Keep every <x id="…"> tag exactly as given, in a valid order, translating only the text inside.',
  'Use a neutral, institutional register suitable for a cultural heritage association.',
] as const
