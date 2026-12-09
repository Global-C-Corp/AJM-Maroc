/**
 * Champs localisés traduits automatiquement, par collection.
 * Les chemins utilisent la notation pointée des groupes Payload.
 */
export type TranslatableField = { path: string; kind: 'plain' | 'richText' }

export const translatableFields = {
  posts: [
    { path: 'title', kind: 'plain' },
    { path: 'excerpt', kind: 'plain' },
    { path: 'richContent', kind: 'richText' },
    { path: 'seo.metaTitle', kind: 'plain' },
    { path: 'seo.metaDescription', kind: 'plain' },
    { path: 'openGraph.ogTitle', kind: 'plain' },
    { path: 'openGraph.ogDescription', kind: 'plain' },
  ],
  projects: [
    { path: 'name', kind: 'plain' },
    { path: 'description', kind: 'plain' },
  ],
  media: [
    { path: 'alt', kind: 'plain' },
    { path: 'caption', kind: 'plain' },
  ],
} as const satisfies Record<string, readonly TranslatableField[]>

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
