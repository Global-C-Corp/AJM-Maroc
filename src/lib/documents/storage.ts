import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'

import { buildStoragePathData } from '@payloadcms/plugin-cloud-storage/utilities'
import { BlobNotFoundError, head } from '@vercel/blob'
import type { Payload } from 'payload'

import { type ByteRange, contentRange } from './range'

/** Métadonnées d’un fichier stocké ; le corps n’est ouvert qu’à la demande (`open`). */
export type StoredFile = {
  size: number
  etag: string | null
  lastModified: Date | null
  /**
   * Ouvre le corps en flux : plage déjà validée par `parseRange` (jamais insatisfiable), ou
   * fichier entier. `partial` est faux si le stockage a renvoyé le fichier entier.
   */
  open: (range: ByteRange | null) => Promise<StoredBody>
}

export type StoredBody = {
  body: ReadableStream<Uint8Array>
  partial: boolean
  contentLength: number | null
  contentRange: string | null
}

type StatArgs = { payload: Payload; filename: string }

/**
 * Même condition que l’adaptateur `vercelBlobStorage` (`enabled`) : avec un jeton, les fichiers
 * sont dans Vercel Blob ; sans jeton (développement, tests), sur le disque local de Payload.
 */
export const usesBlobStorage = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN)

/** Métadonnées du fichier stocké d’un média, ou `null` s’il n’existe pas dans le stockage. */
export function statStoredFile(args: StatArgs): Promise<StoredFile | null> {
  return usesBlobStorage() ? statBlob(args) : statLocal(args)
}

/**
 * Vercel Blob : chemin calculé comme l’adaptateur installé (`buildStoragePathData`, sans
 * préfixe de collection ni préfixe composite), métadonnées par `head()`, corps en flux.
 * La plage transmise au blob est celle déjà validée ici (`bytes=début-fin`), jamais l’en-tête
 * brut du client : mêmes réponses qu’en local.
 */
async function statBlob({ filename }: StatArgs): Promise<StoredFile | null> {
  const token = process.env.BLOB_READ_WRITE_TOKEN
  const { storageFilePath } = buildStoragePathData({
    collectionPrefix: '',
    docPrefix: '',
    filename,
    useCompositePrefixes: false,
  })
  let meta: Awaited<ReturnType<typeof head>>
  try {
    meta = await head(storageFilePath, { token })
  } catch (err) {
    if (err instanceof BlobNotFoundError) return null
    throw err
  }
  const size = meta.size

  const open = async (range: ByteRange | null): Promise<StoredBody> => {
    // Le paramètre `uploadedAt` contourne le cache CDN du blob après remplacement du fichier
    // (même procédé que le gestionnaire statique de l’adaptateur).
    const response = await fetch(`${meta.url}?${meta.uploadedAt.toISOString()}`, {
      headers: range ? { Range: `bytes=${range.start}-${range.end}` } : {},
      cache: 'no-store',
    })
    const partial = Boolean(range) && response.status === 206
    if (!response.body || (response.status !== 200 && !partial)) {
      await response.body?.cancel()
      throw new Error(`[documents] lecture du blob impossible (${response.status})`)
    }
    return {
      body: response.body,
      partial,
      contentLength: partial && range ? range.end - range.start + 1 : size,
      contentRange: partial && range ? contentRange(range, size) : null,
    }
  }

  return {
    size,
    etag: meta.etag ? `"${meta.etag.replace(/^W\/|"/g, '')}"` : null,
    lastModified: meta.uploadedAt,
    open,
  }
}

/** Disque local (sans jeton Blob) : lecture en flux, plage d’octets gérée ici. */
async function statLocal({ payload, filename }: StatArgs): Promise<StoredFile | null> {
  const upload = payload.collections.media.config.upload
  const staticDir = path.resolve(
    typeof upload === 'object' && upload.staticDir ? upload.staticDir : 'media',
  )
  const file = path.resolve(staticDir, path.basename(filename))
  if (!file.startsWith(staticDir + path.sep)) return null

  let info: Awaited<ReturnType<typeof stat>>
  try {
    info = await stat(file)
  } catch {
    return null
  }
  if (!info.isFile()) return null
  const size = info.size

  const open = async (range: ByteRange | null): Promise<StoredBody> => ({
    body: Readable.toWeb(createReadStream(file, range ?? {})) as ReadableStream<Uint8Array>,
    partial: Boolean(range),
    contentLength: range ? range.end - range.start + 1 : size,
    contentRange: range ? contentRange(range, size) : null,
  })

  return {
    size,
    etag: `"${size.toString(16)}-${Math.floor(info.mtimeMs).toString(16)}"`,
    lastModified: info.mtime,
    open,
  }
}
