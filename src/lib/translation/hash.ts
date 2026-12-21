import { createHash } from 'node:crypto'

import {
  type TranslatableCollection,
  getPath,
  translatableFields,
  translatableValue,
} from './fields'

/**
 * Valeurs traduisibles d’un document complet, dans la forme hachée par le hook de traduction
 * (tableaux réduits à leurs sous-champs traduits).
 */
export function translatableSnapshot(
  collection: TranslatableCollection,
  doc: unknown,
): Record<string, unknown> {
  const current: Record<string, unknown> = {}
  for (const field of translatableFields[collection]) {
    const keys = field.path.split('.')
    let cursor = current
    keys.slice(0, -1).forEach((k) => (cursor = (cursor[k] ??= {}) as Record<string, unknown>))
    cursor[keys[keys.length - 1]] = translatableValue(field, getPath(doc, field.path))
  }
  return current
}

/** Empreinte du contenu source FR traduisible (texte + structure rich text). */
export function sourceHash(collection: TranslatableCollection, doc: unknown): string {
  const values = translatableFields[collection].map((f) => [f.path, getPath(doc, f.path) ?? null])
  return createHash('sha256').update(JSON.stringify(values)).digest('hex').slice(0, 32)
}
