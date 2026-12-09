import type { Field, FieldHook } from 'payload'

/** « Préservation du patrimoine » → « preservation-du-patrimoine ». */
export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’]/g, '-')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96)
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const formatSlug =
  (sourceField: string): FieldHook =>
  ({ value, data, originalDoc, req }) => {
    if (typeof value === 'string' && value.trim()) return slugify(value)
    // Génération automatique uniquement depuis la source française.
    if (req.locale && req.locale !== 'fr') return originalDoc?.slug ?? value
    const source = data?.[sourceField] ?? originalDoc?.[sourceField]
    return typeof source === 'string' ? slugify(source) : value
  }

/** Slug unique, partagé entre locales (V1), généré depuis le champ source FR. */
export function slugField(sourceField: string): Field {
  return {
    name: 'slug',
    type: 'text',
    label: 'Slug (URL)',
    unique: true,
    index: true,
    required: true,
    localized: false,
    admin: {
      position: 'sidebar',
      description:
        'Partagé entre les langues. Généré depuis le titre français s’il est laissé vide. Ne pas modifier après publication (URL publique).',
    },
    hooks: { beforeValidate: [formatSlug(sourceField)] },
    validate: (value: unknown) =>
      typeof value === 'string' && SLUG_PATTERN.test(value)
        ? true
        : 'Lettres minuscules, chiffres et tirets uniquement.',
  }
}
