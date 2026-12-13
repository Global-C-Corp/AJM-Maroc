import { unstable_cache } from 'next/cache'
import type { NextRequest } from 'next/server'

import { cacheTags } from '@/hooks/revalidate'
import { getPayloadClient } from '@/lib/data/payload'
import { isValidPublicFilename } from '@/lib/documents/filename'
import { findPublicDocument, type PublicDocument } from '@/lib/documents/lookup'
import { openStoredFile } from '@/lib/documents/storage'

/**
 * `/documents/<nom public>.pdf` : PDF joint à une page publiée, servi en flux depuis le
 * stockage de la médiathèque (jamais d’URL Blob ni `/api/media/file/…` sur le site).
 * Nom neutre en langue, sans barre finale ; anciens noms → 301 ; tout le reste → 404.
 */
export const runtime = 'nodejs'

const CACHE_CONTROL = 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400'

const lookup = unstable_cache(
  async (name: string) => findPublicDocument(await getPayloadClient(), name),
  ['public-document', 'd07-1'],
  { tags: [cacheTags.documents, cacheTags.media, cacheTags.projects, cacheTags.posts] },
)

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
    file = await openStoredFile({
      payload,
      filename: doc.filename,
      range: method === 'GET' ? request.headers.get('range') : null,
      headOnly: method === 'HEAD',
    })
  } catch (err) {
    payload.logger.error({ err, msg: `[documents] ${doc.publicFilename} illisible` })
    return new Response('Document momentanément indisponible.', {
      status: 502,
      headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }
  if (!file) {
    payload.logger.warn({ msg: `[documents] fichier absent du stockage : ${doc.filename}` })
    return notFound(method)
  }

  const headers = documentHeaders(doc)
  if (file.etag) headers.set('ETag', file.etag)
  if (file.lastModified) headers.set('Last-Modified', file.lastModified.toUTCString())

  if (file.status === 416) {
    if (file.contentRange) headers.set('Content-Range', file.contentRange)
    return new Response(null, { status: 416, headers })
  }

  const ifNoneMatch = request.headers.get('if-none-match')
  if (file.etag && ifNoneMatch && ifNoneMatch.split(/\s*,\s*/).includes(file.etag)) {
    await file.body?.cancel()
    return new Response(null, { status: 304, headers })
  }

  if (file.contentLength !== null) headers.set('Content-Length', String(file.contentLength))
  if (file.contentRange) headers.set('Content-Range', file.contentRange)
  // Corps transmis en flux, jamais mis en mémoire tampon (réponses > 4,5 Mo sur Vercel).
  return new Response(method === 'HEAD' ? null : file.body, { status: file.status, headers })
}

export function GET(request: NextRequest, context: Context) {
  return serve(request, context, 'GET')
}

export function HEAD(request: NextRequest, context: Context) {
  return serve(request, context, 'HEAD')
}
