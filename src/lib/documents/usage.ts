import type { Payload, PayloadRequest } from 'payload'

/** Une page (projet ou article) qui joint un fichier de la médiathèque. */
export type DocumentUse = {
  collection: 'projects' | 'posts'
  id: number
  title: string
  published: boolean
}

type Args = { payload: Payload; mediaId: number | string; req?: PayloadRequest }

/**
 * Projets et articles qui joignent ce média dans `attachments[]`, publiés ou non.
 * Lecture serveur (accès ignoré), champs minimaux, titres en français.
 */
export async function findDocumentUses({ payload, mediaId, req }: Args): Promise<DocumentUse[]> {
  const where = { 'attachments.file': { equals: mediaId } }
  const common = {
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
    locale: 'fr',
    req,
  } as const
  const [projects, posts] = await Promise.all([
    payload.find({
      ...common,
      collection: 'projects',
      where,
      select: { name: true, active: true },
    }),
    payload.find({ ...common, collection: 'posts', where, select: { title: true, status: true } }),
  ])
  return [
    ...projects.docs.map((doc) => ({
      collection: 'projects' as const,
      id: doc.id,
      title: doc.name,
      published: doc.active !== false,
    })),
    ...posts.docs.map((doc) => ({
      collection: 'posts' as const,
      id: doc.id,
      title: doc.title,
      published: doc.status === 'published',
    })),
  ]
}

/** Libellé lisible d’un usage : « Projet MADEM », « Article Juin 2018… ». */
export function documentUseLabel(use: Pick<DocumentUse, 'collection' | 'title'>): string {
  return `${use.collection === 'projects' ? 'Projet' : 'Article'} ${use.title}`
}

/** Message de refus de suppression (§4.1). */
export function deleteRefusalMessage(
  uses: ReadonlyArray<Pick<DocumentUse, 'collection' | 'title'>>,
) {
  return `Ce fichier est joint à : ${uses.map(documentUseLabel).join(', ')}. Retirez-le de ces pages avant de le supprimer.`
}
