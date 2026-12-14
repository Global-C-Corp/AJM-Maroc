import {
  APIError,
  type CollectionAfterChangeHook,
  type CollectionAfterDeleteHook,
  type CollectionBeforeChangeHook,
  type CollectionBeforeDeleteHook,
  type CollectionBeforeValidateHook,
  type PayloadRequest,
} from 'payload'

import { publicFilenameStem, toPublicFilename } from '@/lib/documents/filename'
import { isPdfMime, PDF_MAX_BYTES, PDF_TOO_LARGE_MESSAGE } from '@/lib/documents/options'
import { deleteRefusalMessage, findDocumentUses } from '@/lib/documents/usage'
import { relationId } from '@/lib/projects/view'

type NameRow = { id?: string | null; name?: string | null }

/** Noms publics (actuels et anciens) déjà pris par un autre média et contenant `stem`. */
async function takenPublicFilenames(req: PayloadRequest, stem: string, selfId?: number | string) {
  const { docs } = await req.payload.find({
    collection: 'media',
    where: {
      or: [{ publicFilename: { like: stem } }, { 'previousPublicFilenames.name': { like: stem } }],
    },
    select: { publicFilename: true, previousPublicFilenames: true },
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
    req,
  })
  const taken = new Set<string>()
  for (const doc of docs) {
    if (selfId !== undefined && String(doc.id) === String(selfId)) continue
    if (doc.publicFilename) taken.add(doc.publicFilename)
    for (const row of (doc.previousPublicFilenames ?? []) as NameRow[]) {
      if (row.name) taken.add(row.name)
    }
  }
  return taken
}

/**
 * PDF : taille maximale (25 Mo) et nom public prérempli s’il est vide.
 * Le nom d’origine est celui du fichier importé (avant dédoublonnage par Payload).
 */
export const pdfBeforeValidate: CollectionBeforeValidateHook = async ({
  data,
  originalDoc,
  req,
}) => {
  if (!data) return data
  const mimeType = data.mimeType ?? originalDoc?.mimeType
  if (!isPdfMime(mimeType)) return data

  const size = typeof data.filesize === 'number' ? data.filesize : req.file?.size
  if (typeof size === 'number' && size > PDF_MAX_BYTES) {
    throw new APIError(PDF_TOO_LARGE_MESSAGE, 400, undefined, true)
  }

  const current = data.publicFilename ?? originalDoc?.publicFilename
  if (!current) {
    const original = req.file?.name || data.filename || originalDoc?.filename || ''
    const taken = await takenPublicFilenames(req, publicFilenameStem(original), originalDoc?.id)
    data.publicFilename = toPublicFilename(original, (name) => taken.has(name))
  }
  return data
}

/**
 * Historique des noms publics (301 de la route `/documents/`).
 * La valeur saisie est ignorée : seul ce hook écrit `previousPublicFilenames`.
 * L’ancien nom est gardé seulement si le PDF était joint à au moins une page publiée
 * (sinon l’ancienne adresse n’a jamais été servie).
 */
export const pdfFilenameHistory: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  operation,
  req,
}) => {
  if (operation === 'create' || !originalDoc) {
    data.previousPublicFilenames = []
    return data
  }
  const rows = ((originalDoc.previousPublicFilenames ?? []) as NameRow[])
    .filter((row) => row.name)
    .map((row) => ({ id: row.id ?? undefined, name: row.name as string }))

  const before: string | null | undefined = originalDoc.publicFilename
  const after: string | null | undefined = data.publicFilename ?? before
  const mimeType = data.mimeType ?? originalDoc.mimeType

  if (isPdfMime(mimeType) && before && after && before !== after) {
    if (!rows.some((row) => row.name === before)) {
      const uses = await findDocumentUses({ payload: req.payload, mediaId: originalDoc.id, req })
      if (uses.some((use) => use.published)) rows.push({ id: undefined, name: before })
    }
  }
  data.previousPublicFilenames = rows.filter((row) => row.name !== after)
  return data
}

/** Refuse la suppression d’un fichier encore joint à une page (liste des pages). */
export const mediaBeforeDelete: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const uses = await findDocumentUses({ payload: req.payload, mediaId: id, req })
  if (uses.length) throw new APIError(deleteRefusalMessage(uses), 400, undefined, true)
}

/**
 * Supprime la vignette générée pour ce PDF (marqueur `generatedFor` = id du PDF), si plus aucun
 * autre média ne la prend pour vignette. Une image choisie à la main (sans marqueur, ou
 * générée pour un autre PDF) n’est jamais supprimée. Échec journalisé, jamais bloquant.
 */
async function deleteGeneratedThumbnail(
  req: PayloadRequest,
  thumbnailId: number,
  pdfId: number | string,
) {
  try {
    const thumbnail = (await req.payload.findByID({
      collection: 'media',
      id: thumbnailId,
      depth: 0,
      select: { generatedFor: true },
      overrideAccess: true,
      disableErrors: true,
      req,
    })) as { generatedFor?: number | null } | null
    if (!thumbnail?.generatedFor || String(thumbnail.generatedFor) !== String(pdfId)) return
    const { totalDocs } = await req.payload.count({
      collection: 'media',
      where: { thumbnail: { equals: thumbnailId } },
      overrideAccess: true,
      req,
    })
    if (totalDocs === 0) {
      await req.payload.delete({ collection: 'media', id: thumbnailId, overrideAccess: true, req })
    }
  } catch (err) {
    req.payload.logger.warn({ err, msg: `[documents] vignette ${thumbnailId} non supprimée` })
  }
}

/** Après suppression d’un PDF : sa vignette générée part avec lui. */
export const pdfThumbnailCleanup: CollectionAfterDeleteHook = async ({ doc, req }) => {
  const thumbnailId = relationId(doc?.thumbnail)
  if (thumbnailId && doc?.id) await deleteGeneratedThumbnail(req, thumbnailId, doc.id)
  return doc
}

/** Vignette remplacée (régénération ou choix manuel) : l’ancienne vignette générée est supprimée. */
export const pdfThumbnailReplaced: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  req,
}) => {
  const before = relationId(previousDoc?.thumbnail)
  const after = relationId(doc?.thumbnail)
  if (before && before !== after) await deleteGeneratedThumbnail(req, before, doc.id)
  return doc
}
