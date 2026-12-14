/**
 * Branche Vercel Blob du stockage des PDF (`statStoredFile`) : `head()` et `fetch` simulés.
 * La branche disque local est couverte par le test d’intégration de la route.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const head = vi.hoisted(() => vi.fn())
vi.mock('@vercel/blob', () => ({
  head,
  BlobNotFoundError: class BlobNotFoundError extends Error {},
}))

import { BlobNotFoundError } from '@vercel/blob'
import type { Payload } from 'payload'

import { statStoredFile } from '@/lib/documents/storage'

const payload = {} as Payload
const SIZE = 1000
const uploadedAt = new Date('2026-12-01T10:00:00.000Z')

function body() {
  const cancel = vi.fn()
  const stream = new ReadableStream<Uint8Array>({ cancel })
  return { stream, cancel }
}

describe('stockage Vercel Blob', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.stubEnv('BLOB_READ_WRITE_TOKEN', 'vercel_blob_rw_test_000000')
    vi.stubGlobal('fetch', fetchMock)
    head.mockResolvedValue({
      url: 'https://store.public.blob.vercel-storage.com/brochure.pdf',
      size: SIZE,
      etag: 'W/"abc123"',
      uploadedAt,
    })
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    head.mockReset()
    fetchMock.mockReset()
  })

  it('métadonnées par head(), sans lire le corps ; ETag fort normalisé', async () => {
    const file = await statStoredFile({ payload, filename: 'brochure.pdf' })
    expect(head).toHaveBeenCalledWith('brochure.pdf', { token: 'vercel_blob_rw_test_000000' })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(file).toMatchObject({ size: SIZE, etag: '"abc123"', lastModified: uploadedAt })
  })

  it('blob absent → null', async () => {
    head.mockRejectedValueOnce(new BlobNotFoundError())
    expect(await statStoredFile({ payload, filename: 'absent.pdf' })).toBeNull()
  })

  it('fichier entier : aucun en-tête Range, cache du blob contourné', async () => {
    const { stream } = body()
    fetchMock.mockResolvedValueOnce(new Response(stream, { status: 200 }))
    const file = await statStoredFile({ payload, filename: 'brochure.pdf' })
    const stored = await file!.open(null)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe(
      `https://store.public.blob.vercel-storage.com/brochure.pdf?${uploadedAt.toISOString()}`,
    )
    expect(init).toMatchObject({ headers: {}, cache: 'no-store' })
    expect(stored).toMatchObject({ partial: false, contentLength: SIZE, contentRange: null })
  })

  it('plage validée transmise normalisée (jamais l’en-tête brut) → 206', async () => {
    const { stream } = body()
    fetchMock.mockResolvedValueOnce(new Response(stream, { status: 206 }))
    const file = await statStoredFile({ payload, filename: 'brochure.pdf' })
    const stored = await file!.open({ start: 0, end: 99 })
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ headers: { Range: 'bytes=0-99' } })
    expect(stored).toMatchObject({
      partial: true,
      contentLength: 100,
      contentRange: `bytes 0-99/${SIZE}`,
    })
  })

  it('plage demandée mais fichier entier renvoyé (200) → réponse complète', async () => {
    const { stream } = body()
    fetchMock.mockResolvedValueOnce(new Response(stream, { status: 200 }))
    const file = await statStoredFile({ payload, filename: 'brochure.pdf' })
    const stored = await file!.open({ start: 10, end: 19 })
    expect(stored).toMatchObject({ partial: false, contentLength: SIZE, contentRange: null })
  })

  it('erreur du blob → exception, corps fermé', async () => {
    const { stream, cancel } = body()
    fetchMock.mockResolvedValueOnce(new Response(stream, { status: 503 }))
    const file = await statStoredFile({ payload, filename: 'brochure.pdf' })
    await expect(file!.open(null)).rejects.toThrow('(503)')
    expect(cancel).toHaveBeenCalled()
  })
})
