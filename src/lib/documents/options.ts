/**
 * Valeurs partagées des documents PDF (admin Payload, gabarits, route, JSON-LD).
 * Aucune dépendance Payload : importable côté site comme côté tests.
 */

export const PDF_MIME_TYPE = 'application/pdf'

/** 25 Mo (unités décimales, comme la taille affichée sur le site). */
export const PDF_MAX_BYTES = 25_000_000
export const PDF_TOO_LARGE_MESSAGE = 'Ce PDF dépasse 25 Mo. Compressez-le avant de l’importer.'

/** Nombre maximal de documents joints. */
export const MAX_ATTACHMENTS = { projects: 12, posts: 5 } as const

export function isPdfMime(mimeType: unknown): boolean {
  return mimeType === PDF_MIME_TYPE
}

export const documentTypes = [
  'brochure',
  'programme',
  'rapport',
  'invitation',
  'presse',
  'autre',
] as const
export type DocumentType = (typeof documentTypes)[number]

/** Libellés admin (FR). Les libellés publics viennent des dictionnaires (`documentTypes`). */
export const documentTypeOptions = [
  { label: 'Brochure', value: 'brochure' },
  { label: 'Programme', value: 'programme' },
  { label: 'Rapport', value: 'rapport' },
  { label: 'Invitation', value: 'invitation' },
  { label: 'Dossier de presse', value: 'presse' },
  { label: 'Autre', value: 'autre' },
] as const satisfies ReadonlyArray<{ label: string; value: DocumentType }>

/** Langue du fichier lui-même (non localisé). */
export const documentLanguages = ['fr', 'en', 'ar', 'he'] as const
export type DocumentLanguage = (typeof documentLanguages)[number]

export const documentLanguageOptions = [
  { label: 'Français', value: 'fr' },
  { label: 'Anglais', value: 'en' },
  { label: 'Arabe', value: 'ar' },
  { label: 'Hébreu', value: 'he' },
] as const satisfies ReadonlyArray<{ label: string; value: DocumentLanguage }>

export const searchVisibilities = ['index', 'noindex', 'canonical-to-page'] as const
export type SearchVisibility = (typeof searchVisibilities)[number]

export const searchVisibilityOptions = [
  { label: 'Indexable', value: 'index' },
  { label: 'Non indexable (noindex)', value: 'noindex' },
  { label: 'Canonique vers une page', value: 'canonical-to-page' },
] as const satisfies ReadonlyArray<{ label: string; value: SearchVisibility }>
