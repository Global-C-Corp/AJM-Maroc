/**
 * Flux de traduction de bout en bout (base PostgreSQL locale requise) :
 * enregistrement FR non bloquant → job → champs localisés, statuts, anti-boucle,
 * obsolescence après modification FR, édition humaine.
 * Fournisseur `pseudo` (TRANSLATION_PROVIDER=pseudo) : préfixe « [EN] ».
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { getPayload, type Payload } from 'payload'

import config from '@payload-config'
import { TRANSLATION_QUEUE } from '@/hooks/translation'

const hasDb = Boolean(process.env.DATABASE_URL) && process.env.TRANSLATION_PROVIDER === 'pseudo'

describe.skipIf(!hasDb)('traduction asynchrone (Posts)', () => {
  let payload: Payload
  let id: number
  let projectId: number

  const pendingJobs = async () =>
    (
      await payload.find({
        collection: 'payload-jobs',
        where: {
          and: [
            { queue: { equals: TRANSLATION_QUEUE } },
            { 'input.collection': { equals: 'posts' } },
            { 'input.docId': { equals: String(id) } },
          ],
        },
        limit: 50,
        overrideAccess: true,
      })
    ).totalDocs

  const read = (locale: 'fr' | 'en' | 'ar' | 'he') =>
    payload.findByID({
      collection: 'posts',
      id,
      locale,
      fallbackLocale: false,
      depth: 0,
      overrideAccess: true,
    })

  beforeAll(async () => {
    payload = await getPayload({ config })
    const project = await payload.create({
      collection: 'projects',
      locale: 'fr',
      data: {
        name: 'Projet test intégration',
        slug: 'test-integration-projet-posts',
        description: 'Description de test.',
        schemaType: 'Project',
        indexOverride: 'auto',
        active: false,
      },
      overrideAccess: true,
      context: { skipTranslation: true },
    })
    projectId = project.id
  })

  afterAll(async () => {
    if (id)
      await payload.delete({ collection: 'posts', id, overrideAccess: true }).catch(() => undefined)
    if (projectId)
      await payload
        .delete({ collection: 'projects', id: projectId, overrideAccess: true })
        .catch(() => undefined)
  })

  it('l’enregistrement FR n’attend pas la traduction et met le job en file', async () => {
    const doc = await payload.create({
      collection: 'posts',
      locale: 'fr',
      data: {
        title: 'Test intégration traduction',
        slug: 'test-integration-traduction',
        excerpt: 'Chapeau de test.',
        status: 'draft',
        project: projectId,
      },
      overrideAccess: true,
    })
    id = doc.id
    expect(doc.translations?.en?.status).toBe('translating')
    expect(doc.translations?.en?.translatedAt ?? null).toBeNull()
    expect(await pendingJobs()).toBe(1)
  })

  it('le job écrit les champs localisés sans relancer de traduction', async () => {
    await payload.jobs.run({ queue: TRANSLATION_QUEUE, limit: 10 })
    const en = await read('en')
    expect(en.title).toBe('[EN] Test intégration traduction')
    expect(en.excerpt).toBe('[EN] Chapeau de test.')
    expect(en.translations?.en?.status).toBe('up-to-date')
    expect(en.translations?.en?.translatedAt).toBeTruthy()
    expect(en.translations?.he?.status).toBe('up-to-date')
    // Anti-boucle : l’écriture de la traduction ne remet aucun job en file.
    expect(await pendingJobs()).toBe(0)
    // Le FR est intact.
    expect((await read('fr')).title).toBe('Test intégration traduction')
  })

  it('une modification FR hors champs traduisibles ne relance rien', async () => {
    await payload.update({
      collection: 'posts',
      id,
      locale: 'fr',
      data: { author: 'Rédaction de test' },
      overrideAccess: true,
    })
    expect(await pendingJobs()).toBe(0)
    expect((await read('fr')).translations?.en?.status).toBe('up-to-date')
  })

  it('une modification FR du contenu marque les traductions obsolètes puis les rafraîchit', async () => {
    const updated = await payload.update({
      collection: 'posts',
      id,
      locale: 'fr',
      data: { title: 'Titre modifié' },
      overrideAccess: true,
    })
    expect(updated.translations?.en?.status).toBe('outdated')
    expect(updated.translations?.ar?.status).toBe('outdated')
    expect(await pendingJobs()).toBe(1)
    // L’ancienne traduction reste servie pendant le rafraîchissement.
    expect((await read('en')).title).toBe('[EN] Test intégration traduction')

    await payload.jobs.run({ queue: TRANSLATION_QUEUE, limit: 10 })
    const en = await read('en')
    expect(en.title).toBe('[EN] Titre modifié')
    expect(en.translations?.en?.status).toBe('up-to-date')
    expect(await pendingJobs()).toBe(0)
  })

  it('une édition humaine d’une traduction est marquée manuelle, sans job', async () => {
    await payload.update({
      collection: 'posts',
      id,
      locale: 'en',
      data: { title: 'Edited title' },
      overrideAccess: true,
    })
    const en = await read('en')
    expect(en.title).toBe('Edited title')
    expect(en.translations?.en?.manual).toBe(true)
    expect(en.translations?.en?.status).toBe('up-to-date')
    expect(await pendingJobs()).toBe(0)
    // Le FR n’est pas touché.
    expect((await read('fr')).title).toBe('Titre modifié')
  })

  it('un job dont le hash est périmé ne réécrit rien', async () => {
    await payload.update({
      collection: 'posts',
      id,
      locale: 'fr',
      data: { title: 'Version A' },
      overrideAccess: true,
    })
    await payload.update({
      collection: 'posts',
      id,
      locale: 'fr',
      data: { title: 'Version B' },
      overrideAccess: true,
    })
    expect(await pendingJobs()).toBe(2)
    await payload.jobs.run({ queue: TRANSLATION_QUEUE, limit: 10 })
    expect((await read('en')).title).toBe('[EN] Version B')
  })
})
