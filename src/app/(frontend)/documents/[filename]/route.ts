import { unstable_cache } from 'next/cache'
import type { NextRequest } from 'next/server'
import type { Payload } from 'payload'

import { cacheTags } from '@/hooks/revalidate'
import { getPayloadClient } from '@/lib/data/payload'
import { isValidPublicFilename } from '@/lib/documents/filename'
import {
  type DocumentLookup,
  findPublicDocument,
  type PublicDocument,
} from '@/lib/documents/lookup'
import { parseRange } from '@/lib/documents/range'
import { statStoredFile } from '@/lib/documents/storage'

/**
 * `/documents/<nom public>.pdf` : PDF joint à une page publiée, servi en flux depuis le
 * stockage de la médiathèque (jamais d’URL Blob ni `/api/media/file/…` sur le site).
 * Nom neutre en langue, sans barre finale ; anciens noms → 301 ; tout le reste → 404.
 */
export const runtime = 'nodejs'

const CACHE_CONTROL = 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400'
/** Réponse partielle (206) : navigateur seulement, jamais stockée par un CDN partagé. */
const CACHE_CONTROL_PARTIAL = 'private, max-age=300'

/** Levée pour qu’un nom introuvable ne crée pas d’entrée de cache (noms arbitraires). */
class DocumentMissing extends Error {}

const cachedLookup = unstable_cache(
  async (name: string): Promise<Exclude<DocumentLookup, { status: 'missing' }>> => {
    const result = await findPublicDocument(await getPayloadClient(), name)
    if (result.status === 'missing') throw new DocumentMissing()
    return result
  },
  ['public-document', 'd07-2'],
  { tags: [cacheTags.documents, cacheTags.media, cacheTags.projects, cacheTags.posts] },
)

async function lookup(name: string): Promise<DocumentLookup> {
  try {
    return await cachedLookup(name)
  } catch (err) {
    if (err instanceof DocumentMissing) return { status: 'missing' }
    throw err
  }
}

type Context = { params: Promise<{ filename: string }> }

function notFound(method: string) {
  return new Response(method === 'HEAD' ? null : 'Document introuvable.', {
    status: 404,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=60',
      'X-Robots-Tag': 'noindex',
    },
  })
}

function redirect(location: string, status: 301 | 308) {
  return new Response(null, {
    status,
    headers: { Location: location, 'Cache-Control': CACHE_CONTROL },
  })
}

function unavailable(payload: Payload, doc: PublicDocument, err: unknown) {
  payload.logger.error({ err, msg: `[documents] ${doc.publicFilename} illisible` })
  return new Response('Document momentanément indisponible.', {
    status: 502,
    headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
  })
}

function documentHeaders(doc: PublicDocument): Headers {
  const headers = new Headers({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `inline; filename="${doc.publicFilename}"`,
    'Cache-Control': CACHE_CONTROL,
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff',
  })
  if (doc.searchVisibility === 'noindex') headers.set('X-Robots-Tag', 'noindex')
  if (doc.searchVisibility === 'canonical-to-page' && doc.canonicalUrl) {
    headers.set('Link', `<${doc.canonicalUrl}>; rel="canonical"`)
  }
  return headers
}

async function serve(request: NextRequest, { params }: Context, method: 'GET' | 'HEAD') {
  const { filename } = await params
  // Motif vérifié avant toute requête : ni `/`, ni `..`, ni majuscules.
  if (!isValidPublicFilename(filename)) return notFound(method)
  if (new URL(request.url).pathname.endsWith('/')) return redirect(`/documents/${filename}`, 308)

  const result = await lookup(filename)
  if (result.status === 'moved') return redirect(`/documents/${result.to}`, 301)
  if (result.status === 'missing') return notFound(method)

  const { doc } = result
  const payload = await getPayloadClient()
  let file
  try {
    file = await statStoredFile({ payload, filename: doc.filename })
  } catch (err) {
    return unavailable(payload, doc, err)
  }
  if (!file) {
    payload.logger.warn({ msg: `[documents] fichier absent du stockage : ${doc.filename}` })
    return notFound(method)
  }

  const headers = documentHeaders(doc)
  if (file.etag) headers.set('ETag', file.etag)
  if (file.lastModified) headers.set('Last-Modified', file.lastModified.toUTCString())

  // RFC 9110 § 13.2.2 : If-None-Match avant Range ; aucun corps ouvert pour un 304.
  const ifNoneMatch = request.headers.get('if-none-match')
  if (file.etag && ifNoneMatch && ifNoneMatch.split(/\s*,\s*/).includes(file.etag)) {
    return new Response(null, { status: 304, headers })
  }

  // If-Range différent de l’ETag courant : fichier entier (la plage visait une autre version).
  const ifRange = request.headers.get('if-range')
  const rangeHeader =
    method === 'GET' && (!ifRange || ifRange === file.etag) ? request.headers.get('range') : null
  const range = parseRange(rangeHeader, file.size)
  if (range === 'unsatisfiable') {
    headers.set('Content-Range', `bytes */${file.size}`)
    headers.set('Cache-Control', 'no-store')
    return new Response(null, { status: 416, headers })
  }

  if (method === 'HEAD') {
    headers.set('Content-Length', String(file.size))
    return new Response(null, { status: 200, headers })
  }

  let stored
  try {
    stored = await file.open(range)
  } catch (err) {
    return unavailable(payload, doc, err)
  }
  if (stored.contentLength !== null) headers.set('Content-Length', String(stored.contentLength))
  if (stored.partial) {
    if (stored.contentRange) headers.set('Content-Range', stored.contentRange)
    headers.set('Cache-Control', CACHE_CONTROL_PARTIAL)
  }
  // Corps transmis en flux, jamais mis en mémoire tampon (réponses > 4,5 Mo sur Vercel).
  return new Response(stored.body, { status: stored.partial ? 206 : 200, headers })
}

export function GET(request: NextRequest, context: Context) {
  return serve(request, context, 'GET')
}

export function HEAD(request: NextRequest, context: Context) {
  return serve(request, context, 'HEAD')
}
