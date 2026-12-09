import { createHash } from 'node:crypto'

import { type TranslatableCollection, getPath, translatableFields } from './fields'

/** Empreinte du contenu source FR traduisible (texte + structure rich text). */
export function sourceHash(collection: TranslatableCollection, doc: unknown): string {
  const values = translatableFields[collection].map((f) => [f.path, getPath(doc, f.path) ?? null])
  return createHash('sha256').update(JSON.stringify(values)).digest('hex').slice(0, 32)
}
