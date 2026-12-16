/**
 * Route `/documents/[filename]` (§8.3) : en-têtes, HEAD, plages d’octets, 404, 301, robots,
 * canonical, barre finale. Base PostgreSQL locale ; fichiers sur disque (branche locale du
 * stockage, sans jeton Blob). Fixtures PDF générées : ≈ 50 ko et 6 Mo.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { getPayload, type Payload } from 'payload'

import config from '@payload-config'

import { assertDisposableDatabase } from '../helpers/db'
import { makeTestPdf } from '../helpers/pdf'

vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({
  unstable_cache: <T>(fn: T) => fn,
  revalidateTag: () => undefined,
}))

const hasDb = Boolean(process.env.DATABASE_URL)
if (hasDb) assertDisposableDatabase('Tests documents (route)')
const context = { skipTranslation: true, skipRevalidate: true }
const tag = `r${Date.now().toString(36)}`

describe.skipIf(!hasDb)('route /documents/[filename]', () => {
  let payload: Payload
  let route: typeof import('@/app/(frontend)/documents/[filename]/route')
  const created: { collection: 'media' | 'projects' | 'posts'; id: number }[] = []
  const names = {
    small: `ajm-route-${tag}-petit-2018.pdf`,
    large: `ajm-route-${tag}-grand-2019.pdf`,
    draft: `ajm-route-${tag}-brouillon.pdf`,
    noindex: `ajm-route-${tag}-invitation.pdf`,
    canonical: `ajm-route-${tag}-canonique.pdf`,
  }
  let smallSize = 0
  let largeSize = 0
  let projectSlug = ''
  let projectId = 0
  let baseRows: ReturnType<typeof row>[] = []

  const call = (method: 'GET' | 'HEAD', path: string, headers: Record<string, string> = {}) => {
    const request = new NextRequest(new URL(path, 'https://ajm-maroc.org'), { method, headers })
    const filename = decodeURIComponent(path.split('/')[2] ?? '')
    return route[method](request, { params: Promise.resolve({ filename }) })
  }

  const createPdf = async (publicFilename: string, targetBytes = 0, data = {}) => {
    const buffer = await makeTestPdf({ title: publicFilename, targetBytes })
    const doc = await payload.create({
      collection: 'media',
      data: { publicFilename, ...data },
      file: {
        data: buffer,
        mimetype: 'application/pdf',
        name: `${publicFilename}`,
        size: buffer.length,
      },
      overrideAccess: true,
      context,
    })
    created.push({ collection: 'media', id: doc.id })
    return { doc, size: buffer.length }
  }

  const row = (file: number) => ({
    file,
    title: 'Fixture',
    documentType: 'brochure' as const,
    language: 'fr' as const,
  })

  beforeAll(async () => {
    payload = await getPayload({ config })
    route = await import('@/app/(frontend)/documents/[filename]/route')

    const small = await createPdf(names.small, 50_000)
    const large = await createPdf(names.large, 6_000_000)
    const draft = await createPdf(names.draft)
    const noindex = await createPdf(names.noindex, 0, { searchVisibility: 'noindex' })
    smallSize = small.size
    largeSize = large.size

    projectSlug = `test-route-${tag}`
    const project = await payload.create({
      collection: 'projects',
      locale: 'fr',
      data: {
        name: `Projet route ${tag}`,
        slug: projectSlug,
        description: 'Projet de test.',
        schemaType: 'Project',
        active: true,
        attachments: [row(small.doc.id), row(large.doc.id), row(noindex.doc.id)],
      } as never,
      overrideAccess: true,
      context,
    })
    created.push({ collection: 'projects', id: project.id })

    const canonical = await createPdf(names.canonical, 0, {
      searchVisibility: 'canonical-to-page',
      canonicalPage: { relationTo: 'projects', value: project.id },
    })
    projectId = project.id
    baseRows = [row(small.doc.id), row(large.doc.id), row(noindex.doc.id), row(canonical.doc.id)]
    await payload.update({
      collection: 'projects',
      id: project.id,
      data: { attachments: baseRows },
      overrideAccess: true,
      context,
    })

    const post = await payload.create({
      collection: 'posts',
      locale: 'fr',
      data: {
        title: `Brouillon ${tag}`,
        slug: `test-route-brouillon-${tag}`,
        project: project.id,
        status: 'draft',
        attachments: [row(draft.doc.id)],
      },
      overrideAccess: true,
      context,
    })
    created.push({ collection: 'posts', id: post.id })

    // Renommage d’un PDF publié : l’ancien nom doit rediriger (301).
    await payload.update({
      collection: 'media',
      id: small.doc.id,
      data: { publicFilename: `ajm-route-${tag}-petit-v2-2018.pdf` },
      overrideAccess: true,
      context,
    })
  })

  afterAll(async () => {
    for (const { collection, id } of [...created].reverse().filter((c) => c.collection !== 'media'))
      await payload.delete({ collection, id, overrideAccess: true, context }).catch(() => undefined)
    for (const { collection, id } of [...created].reverse().filter((c) => c.collection === 'media'))
      await payload.delete({ collection, id, overrideAccess: true, context }).catch(() => undefined)
  })

  it('200 : PDF joint à une page publiée, en-têtes et corps complet (6 Mo en flux)', async () => {
    const res = await call('GET', `/documents/${names.large}`)
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('application/pdf')
    expect(res.headers.get('content-disposition')).toBe(`inline; filename="${names.large}"`)
    expect(res.headers.get('cache-control')).toBe(
      'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
    )
    expect(res.headers.get('accept-ranges')).toBe('bytes')
    expect(res.headers.get('x-content-type-options')).toBe('nosniff')
    expect(res.headers.get('etag')).toMatch(/^".+"$/)
    expect(res.headers.get('last-modified')).toBeTruthy()
    expect(res.headers.get('x-robots-tag')).toBeNull()
    expect(res.headers.get('link')).toBeNull()
    expect(Number(res.headers.get('content-length'))).toBe(largeSize)
    const body = Buffer.from(await res.arrayBuffer())
    expect(body.length).toBe(largeSize)
    expect(body.subarray(0, 5).toString()).toBe('%PDF-')
  })

  it('HEAD : mêmes en-têtes, sans corps', async () => {
    const res = await call('HEAD', `/documents/${names.large}`)
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('application/pdf')
    expect(Number(res.headers.get('content-length'))).toBe(largeSize)
    expect(res.body).toBeNull()
  })

  it('Range: bytes=0-99 → 206, Content-Range, 100 octets', async () => {
    const res = await call('GET', `/documents/${names.large}`, { Range: 'bytes=0-99' })
    expect(res.status).toBe(206)
    expect(res.headers.get('content-range')).toBe(`bytes 0-99/${largeSize}`)
    expect(res.headers.get('content-length')).toBe('100')
    expect((await res.arrayBuffer()).byteLength).toBe(100)
  })

  it('Range hors limites → 416', async () => {
    const res = await call('GET', `/documents/${names.large}`, {
      Range: `bytes=${largeSize + 10}-`,
    })
    expect(res.status).toBe(416)
    expect(res.headers.get('content-range')).toBe(`bytes */${largeSize}`)
    // Jamais en cache partagé : une 416 mise en cache casserait les requêtes suivantes.
    expect(res.headers.get('cache-control')).toBe('no-store')
  })

  it('206 : cache navigateur seulement ; plage inversée → 200, fichier entier', async () => {
    const partial = await call('GET', `/documents/${names.large}`, { Range: 'bytes=0-99' })
    expect(partial.headers.get('cache-control')).toBe('private, max-age=300')
    await partial.body?.cancel()
    const full = await call('GET', `/documents/${names.small.replace('petit', 'petit-v2')}`, {
      Range: 'bytes=50-10',
    })
    expect(full.status).toBe(200)
    expect(full.headers.get('cache-control')).toMatch(/^public, /)
    expect((await full.arrayBuffer()).byteLength).toBe(smallSize)
  })

  it('If-None-Match évalué avant Range : 304 même pour une plage insatisfiable', async () => {
    const first = await call('HEAD', `/documents/${names.large}`)
    const res = await call('GET', `/documents/${names.large}`, {
      'If-None-Match': first.headers.get('etag') ?? '',
      Range: `bytes=${largeSize + 10}-`,
    })
    expect(res.status).toBe(304)
  })

  it('If-Range périmé : fichier entier au lieu de la plage', async () => {
    const res = await call('GET', `/documents/${names.large}`, {
      Range: 'bytes=0-99',
      'If-Range': '"ancienne-version"',
    })
    expect(res.status).toBe(200)
    expect(res.headers.get('content-length')).toBe(String(largeSize))
    await res.body?.cancel()
  })

  it('If-None-Match identique → 304', async () => {
    const first = await call('HEAD', `/documents/${names.large}`)
    const res = await call('GET', `/documents/${names.large}`, {
      'If-None-Match': first.headers.get('etag') ?? '',
    })
    expect(res.status).toBe(304)
  })

  it('nom inconnu → 404 ; nom invalide → 404 sans requête en base', async () => {
    expect((await call('GET', `/documents/ajm-inconnu-${tag}.pdf`)).status).toBe(404)
    const find = vi.spyOn(payload, 'find')
    const count = vi.spyOn(payload, 'count')
    for (const bad of ['..%2Fx.pdf', 'AJM-MADEM.pdf', 'ajm-madem.PDF', 'ajm_madem.pdf']) {
      const res = await call('GET', `/documents/${bad}`)
      expect(res.status).toBe(404)
      expect(res.headers.get('x-robots-tag')).toBe('noindex')
    }
    expect(find).not.toHaveBeenCalled()
    expect(count).not.toHaveBeenCalled()
    find.mockRestore()
    count.mockRestore()
  })

  it('lecture anonyme : PDF publié peuplable, brouillon exclu de la médiathèque', async () => {
    const result = await payload.find({
      collection: 'media',
      where: { publicFilename: { in: [names.large, names.draft] } },
      depth: 0,
      overrideAccess: false,
    })
    expect(result.docs.map((doc) => doc.publicFilename)).toEqual([names.large])
    const project = await payload.findByID({
      collection: 'projects',
      id: projectId,
      depth: 2,
      overrideAccess: false,
    })
    expect(
      project.attachments?.some(
        (item) => typeof item.file === 'object' && item.file?.publicFilename === names.large,
      ),
    ).toBe(true)
  })

  it('PDF joint seulement à un brouillon → 404', async () => {
    expect((await call('GET', `/documents/${names.draft}`)).status).toBe(404)
  })

  it('ancien nom public → 301 vers le nom actuel', async () => {
    const res = await call('GET', `/documents/${names.small}`)
    expect(res.status).toBe(301)
    expect(res.headers.get('location')).toBe(`/documents/ajm-route-${tag}-petit-v2-2018.pdf`)
    const target = await call('GET', `/documents/ajm-route-${tag}-petit-v2-2018.pdf`)
    expect(target.status).toBe(200)
    expect((await target.arrayBuffer()).byteLength).toBe(smallSize)
  })

  it('ancien nom d’un PDF retiré des pages publiées → 404, nom actuel jamais révélé', async () => {
    const { doc } = await createPdf(`ajm-route-${tag}-retire.pdf`)
    await payload.update({
      collection: 'projects',
      id: projectId,
      data: { attachments: [...baseRows, row(doc.id)] },
      overrideAccess: true,
      context,
    })
    await payload.update({
      collection: 'media',
      id: doc.id,
      data: { publicFilename: `ajm-route-${tag}-retire-v2.pdf` },
      overrideAccess: true,
      context,
    })
    expect((await call('HEAD', `/documents/ajm-route-${tag}-retire.pdf`)).status).toBe(301)

    await payload.update({
      collection: 'projects',
      id: projectId,
      data: { attachments: baseRows },
      overrideAccess: true,
      context,
    })
    const old = await call('GET', `/documents/ajm-route-${tag}-retire.pdf`)
    expect(old.status).toBe(404)
    expect(old.headers.get('location')).toBeNull()
    expect((await call('GET', `/documents/ajm-route-${tag}-retire-v2.pdf`)).status).toBe(404)
  })

  it('noindex → X-Robots-Tag ; canonical-to-page → en-tête Link', async () => {
    const noindex = await call('HEAD', `/documents/${names.noindex}`)
    expect(noindex.headers.get('x-robots-tag')).toBe('noindex')
    const canonical = await call('HEAD', `/documents/${names.canonical}`)
    expect(canonical.headers.get('link')).toMatch(
      new RegExp(`^<https?://[^>]+/projets/${projectSlug}/>; rel="canonical"$`),
    )
    expect(canonical.headers.get('x-robots-tag')).toBeNull()
  })

  it('barre finale → 308 vers l’adresse sans barre, jamais de préfixe de langue', async () => {
    const res = await call('GET', `/documents/${names.large}/`)
    expect(res.status).toBe(308)
    expect(res.headers.get('location')).toBe(`/documents/${names.large}`)
  })
})
