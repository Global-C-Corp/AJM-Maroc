/**
 * Champs localisés traduits automatiquement, par collection.
 * Les chemins utilisent la notation pointée des groupes Payload.
 * `arrayText` : tableau non localisé dont certains sous-champs texte sont localisés
 * (les lignes, leurs identifiants et les sous-champs non localisés sont conservés).
 */
export type TranslatableField =
  | { path: string; kind: 'plain' | 'richText' }
  | { path: string; kind: 'arrayText'; subfields: readonly string[] }

export const translatableFields = {
  posts: [
    { path: 'title', kind: 'plain' },
    { path: 'excerpt', kind: 'plain' },
    { path: 'richContent', kind: 'richText' },
    { path: 'seo.metaTitle', kind: 'plain' },
    { path: 'seo.metaDescription', kind: 'plain' },
    { path: 'openGraph.ogTitle', kind: 'plain' },
    { path: 'openGraph.ogDescription', kind: 'plain' },
    { path: 'location', kind: 'plain' },
    { path: 'credits', kind: 'plain' },
    { path: 'contributors', kind: 'arrayText', subfields: ['role'] },
    { path: 'attachments', kind: 'arrayText', subfields: ['title', 'description'] },
  ],
  projects: [
    { path: 'name', kind: 'plain' },
    { path: 'description', kind: 'plain' },
    { path: 'definition', kind: 'plain' },
    { path: 'familyLabel', kind: 'plain' },
    { path: 'facts.frequency', kind: 'plain' },
    { path: 'facts.audience', kind: 'plain' },
    { path: 'facts.programme', kind: 'plain' },
    { path: 'facts.places', kind: 'arrayText', subfields: ['name', 'city'] },
    { path: 'facts.nextDate.city', kind: 'plain' },
    { path: 'courseDetails.level', kind: 'plain' },
    { path: 'courseDetails.schedule', kind: 'plain' },
    { path: 'body', kind: 'richText' },
    { path: 'milestones', kind: 'arrayText', subfields: ['title', 'summary', 'place'] },
    { path: 'keyFigures', kind: 'arrayText', subfields: ['label'] },
    { path: 'sources', kind: 'arrayText', subfields: ['title'] },
    { path: 'publications', kind: 'arrayText', subfields: ['title'] },
    { path: 'partners', kind: 'arrayText', subfields: ['role', 'period'] },
    { path: 'attachments', kind: 'arrayText', subfields: ['title', 'description'] },
    { path: 'seo.metaTitle', kind: 'plain' },
    { path: 'seo.metaDescription', kind: 'plain' },
  ],
  media: [
    { path: 'alt', kind: 'plain' },
    { path: 'caption', kind: 'plain' },
  ],
} as const satisfies Record<string, readonly TranslatableField[]>

/**
 * Collections dont la relecture humaine par langue est un groupe localisé (D-06) :
 * la traduction automatique efface la relecture de la locale cible.
 */
export const localizedReviewGroup: Partial<Record<string, string>> = { projects: 'review' }
/** Collections dont la relecture est portée par `translations.<locale>.reviewedAt`. */
export const statusReviewCollections: ReadonlySet<string> = new Set(['posts'])

/** Valeur comparable d’un champ traduisible (tableaux : sous-champs traduits seulement). */
export function translatableValue(field: TranslatableField, value: unknown): unknown {
  if (field.kind !== 'arrayText') return value ?? null
  if (!Array.isArray(value)) return []
  return value.map((row) =>
    Object.fromEntries(
      field.subfields.map((key) => [key, (row as Record<string, unknown>)?.[key] ?? null]),
    ),
  )
}

export type TranslatableCollection = keyof typeof translatableFields

export function isTranslatableCollection(slug: string): slug is TranslatableCollection {
  return slug in translatableFields
}

export function getPath(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in acc) return (acc as Record<string, unknown>)[key]
    return undefined
  }, obj)
}

export function setPath(obj: Record<string, unknown>, path: string, value: unknown) {
  const keys = path.split('.')
  let cursor: Record<string, unknown> = obj
  keys.slice(0, -1).forEach((key) => {
    if (!cursor[key] || typeof cursor[key] !== 'object') cursor[key] = {}
    cursor = cursor[key] as Record<string, unknown>
  })
  cursor[keys[keys.length - 1]] = value
}
