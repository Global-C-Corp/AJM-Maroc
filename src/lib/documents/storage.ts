import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'

import { buildStoragePathData } from '@payloadcms/plugin-cloud-storage/utilities'
import { BlobNotFoundError, head } from '@vercel/blob'
import type { Payload } from 'payload'

import { contentRange, parseRange } from './range'

/** Corps et métadonnées d’un fichier stocké, prêts pour la réponse HTTP. */
export type StoredFile = {
  status: 200 | 206 | 416
  body: ReadableStream<Uint8Array> | null
  size: number
  contentLength: number | null
  contentRange: string | null
  etag: string | null
  lastModified: Date | null
}

type OpenArgs = {
  payload: Payload
  filename: string
  range: string | null
  /** `HEAD` : métadonnées seulement, aucun corps lu. */
  headOnly: boolean
}

/**
 * Même condition que l’adaptateur `vercelBlobStorage` (`enabled`) : avec un jeton, les fichiers
 * sont dans Vercel Blob ; sans jeton (développement, tests), sur le disque local de Payload.
 */
export const usesBlobStorage = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN)

/** Ouvre le fichier stocké d’un média, ou `null` s’il n’existe pas dans le stockage. */
export function openStoredFile(args: OpenArgs): Promise<StoredFile | null> {
  return usesBlobStorage() ? openBlob(args) : openLocal(args)
}

/**
 * Vercel Blob : chemin calculé comme l’adaptateur installé (`buildStoragePathData`, sans
 * préfixe de collection ni préfixe composite), URL obtenue par `head()`, corps en flux.
 */
async function openBlob({ filename, range, headOnly }: OpenArgs): Promise<StoredFile | null> {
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
  const base = {
    size: meta.size,
    etag: meta.etag ? `"${meta.etag.replace(/^W\/|"/g, '')}"` : null,
    lastModified: meta.uploadedAt,
  }
  if (headOnly) {
    return { ...base, status: 200, body: null, contentLength: meta.size, contentRange: null }
  }

  // Le paramètre `uploadedAt` contourne le cache CDN du blob après remplacement du fichier
  // (même procédé que le gestionnaire statique de l’adaptateur).
  const response = await fetch(`${meta.url}?${meta.uploadedAt.toISOString()}`, {
    headers: range ? { Range: range } : {},
    cache: 'no-store',
  })
  if (response.status === 416) {
    await response.body?.cancel()
    return {
      ...base,
      status: 416,
      body: null,
      contentLength: null,
      contentRange: `bytes */${meta.size}`,
    }
  }
  if (!response.ok || !response.body) {
    await response.body?.cancel()
    throw new Error(`[documents] lecture du blob impossible (${response.status})`)
  }
  const partial = response.status === 206
  const length = response.headers.get('content-length')
  return {
    ...base,
    status: partial ? 206 : 200,
    body: response.body,
    contentLength: length ? Number(length) : partial ? null : meta.size,
    contentRange: partial ? response.headers.get('content-range') : null,
  }
}

/** Disque local (sans jeton Blob) : lecture en flux, plage d’octets gérée ici. */
async function openLocal({
  payload,
  filename,
  range,
  headOnly,
}: OpenArgs): Promise<StoredFile | null> {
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
  const base = {
    size,
    etag: `"${size.toString(16)}-${Math.floor(info.mtimeMs).toString(16)}"`,
    lastModified: info.mtime,
  }

  const parsed = parseRange(range, size)
  if (parsed === 'unsatisfiable') {
    return {
      ...base,
      status: 416,
      body: null,
      contentLength: null,
      contentRange: `bytes */${size}`,
    }
  }
  if (headOnly) {
    return { ...base, status: 200, body: null, contentLength: size, contentRange: null }
  }
  const stream = (opts: { start?: number; end?: number }) =>
    Readable.toWeb(createReadStream(file, opts)) as ReadableStream<Uint8Array>
  if (parsed) {
    return {
      ...base,
      status: 206,
      body: stream(parsed),
      contentLength: parsed.end - parsed.start + 1,
      contentRange: contentRange(parsed, size),
    }
  }
  return { ...base, status: 200, body: stream({}), contentLength: size, contentRange: null }
}
