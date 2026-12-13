/**
 * Valeurs partagées du modèle « Projet » (admin Payload, gabarits, JSON-LD).
 * Aucune dépendance Payload : importable côté site comme côté tests.
 */

export const projectSchemaTypes = ['Project', 'EventSeries', 'Course'] as const
export type ProjectSchemaType = (typeof projectSchemaTypes)[number]

export const projectSchemaTypeOptions = [
  { label: 'Programme / projet (Project)', value: 'Project' },
  { label: 'Série d’événements (EventSeries)', value: 'EventSeries' },
  { label: 'Cours (Course)', value: 'Course' },
] as const satisfies ReadonlyArray<{ label: string; value: ProjectSchemaType }>

export const sourceTypes = ['ajm', 'press', 'institutional', 'academic', 'partner'] as const
export type SourceType = (typeof sourceTypes)[number]

export const sourceTypeOptions = [
  { label: 'AJM', value: 'ajm' },
  { label: 'Presse', value: 'press' },
  { label: 'Institutionnel', value: 'institutional' },
  { label: 'Académique', value: 'academic' },
  { label: 'Partenaire', value: 'partner' },
] as const satisfies ReadonlyArray<{ label: string; value: SourceType }>

export const courseModeOptions = [
  { label: 'Sur place', value: 'onsite' },
  { label: 'En ligne', value: 'online' },
  { label: 'Mixte', value: 'mixed' },
] as const

/**
 * Précision d’une date d’étape : la source donne parfois seulement le mois ou l’année
 * (« juin 2023 ») ; la date est alors saisie au 1er du mois (ou au 1er janvier) et affichée
 * sans le jour, jamais avec un jour inventé.
 */
export const datePrecisionOptions = [
  { label: 'Jour', value: 'day' },
  { label: 'Mois', value: 'month' },
  { label: 'Année', value: 'year' },
] as const
export type DatePrecision = (typeof datePrecisionOptions)[number]['value']

export const indexOverrides = ['auto', 'force-noindex', 'force-index'] as const
export type IndexOverride = (typeof indexOverrides)[number]

export const indexOverrideOptions = [
  { label: 'Automatique (grille de complétude)', value: 'auto' },
  { label: 'Forcer noindex', value: 'force-noindex' },
  { label: 'Forcer index (administrateurs, motif requis)', value: 'force-index' },
] as const satisfies ReadonlyArray<{ label: string; value: IndexOverride }>

export const indexStatusOptions = [
  { label: 'Indexable (index)', value: 'index' },
  { label: 'Non indexable (noindex)', value: 'noindex' },
] as const

/** Langues des articles de presse. */
export const pressLanguageOptions = [
  { label: 'Français', value: 'fr' },
  { label: 'English', value: 'en' },
  { label: 'العربية', value: 'ar' },
  { label: 'עברית', value: 'he' },
] as const

/** Bornes éditoriales (D-06) : définition directe, chapô d’article, métadonnées. */
export const DEFINITION_WORDS = { min: 40, max: 70 } as const
export const EXCERPT_CHARS = { min: 140, max: 160 } as const
export const META_TITLE_MAX = 60
export const META_DESCRIPTION_MAX = 160
