import type { Access, PayloadRequest, Where } from 'payload'

import { PDF_MIME_TYPE } from '@/lib/documents/options'

/** Les PDF non joints à une page publique ne sont jamais exposés par les lectures anonymes.
 * Même critère que findPublicDocument : projet actif ou publication publiée.
 * Les relations sont lues sans population, pour éviter de rappeler l'accès Media.
 * Le cache est limité à la requête, pas au processus ni au CDN.
 */
const publishedIdsByRequest = new WeakMap<PayloadRequest, Promise<number[]>>()

function publishedPdfIds(req: PayloadRequest): Promise<number[]> {
  const existing = publishedIdsByRequest.get(req)
  if (existing) return existing
  const pending = (async () => {
    const common = {
      depth: 0,
      select: { attachments: true },
      pagination: false,
      limit: 0,
      overrideAccess: true,
      req,
    } as const
    const [projects, posts] = await Promise.all([
      req.payload.find({ ...common, collection: 'projects', where: { active: { equals: true } } }),
      req.payload.find({
        ...common,
        collection: 'posts',
        where: { status: { equals: 'published' } },
      }),
    ])
    const ids = new Set<number>()
    for (const doc of [...projects.docs, ...posts.docs]) {
      for (const row of doc.attachments ?? []) {
        const id = typeof row.file === 'number' ? row.file : row.file?.id
        if (typeof id === 'number') ids.add(id)
      }
    }
    return [...ids]
  })()
  publishedIdsByRequest.set(req, pending)
  return pending
}

export const publicMediaRead: Access = async ({ req }) => {
  if (req.user) return true
  const nonPdf: Where = { mimeType: { not_equals: PDF_MIME_TYPE } }
  const ids = await publishedPdfIds(req)
  // Les PDF déjà publics restent peuplables sur les pages, sans overrideAccess global.
  return ids.length ? { or: [nonPdf, { id: { in: ids } }] } : nonPdf
}
