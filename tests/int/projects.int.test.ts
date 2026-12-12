/**
 * Projets : traduction des tableaux (étapes, chiffres), effacement de la relecture
 * après une retraduction, et calcul du statut d’indexation par langue.
 * Base PostgreSQL locale migrée + TRANSLATION_PROVIDER=pseudo requis.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { getPayload, type Payload } from 'payload'

import config from '@payload-config'
import { TRANSLATION_QUEUE } from '@/hooks/translation'

const hasDb = Boolean(process.env.DATABASE_URL) && process.env.TRANSLATION_PROVIDER === 'pseudo'

describe.skipIf(!hasDb)('projets : traduction, relecture et indexation', () => {
  let payload: Payload
  let id: number

  const read = (locale: 'fr' | 'en') =>
    payload.findByID({
      collection: 'projects',
      id,
      locale,
      fallbackLocale: false,
      depth: 0,
      overrideAccess: true,
    })

  type Missing = { criteria: { id: string; ok: boolean; missing: string[] }[] }
  const languageCriterion = (doc: { indexMissing?: unknown }) =>
    (doc.indexMissing as Missing | null)?.criteria.find((c) => c.id === 'language')

  const runJobs = () => payload.jobs.run({ queue: TRANSLATION_QUEUE, limit: 20 })

  beforeAll(async () => {
    payload = await getPayload({ config })
  })

  afterAll(async () => {
    if (id)
      await payload
        .delete({ collection: 'projects', id, overrideAccess: true })
        .catch(() => undefined)
  })

  it('traduit les sous-champs des tableaux sans toucher aux champs non traduisibles', async () => {
    const doc = await payload.create({
      collection: 'projects',
      locale: 'fr',
      data: {
        name: 'Projet intégration',
        slug: 'test-integration-projet',
        description: 'Description de test.',
        schemaType: 'Project',
        indexOverride: 'auto',
        active: false,
        definition: 'Définition de test.',
        milestones: [{ date: '2022-03-10', title: 'Première étape' }],
        keyFigures: [
          {
            value: '3',
            label: 'éditions',
            sourceUrl: '#etapes',
            sourceName: 'AJM',
            sourceDate: '2024-03-09',
          },
        ],
      },
      overrideAccess: true,
    })
    id = doc.id
    expect(doc.indexStatus).toBe('noindex')

    await runJobs()
    const en = await read('en')
    expect(en.definition).toBe('[EN] Définition de test.')
    expect(en.milestones?.[0]?.title).toBe('[EN] Première étape')
    expect(en.milestones?.[0]?.date?.slice(0, 10)).toBe('2022-03-10')
    expect(en.keyFigures?.[0]?.label).toBe('[EN] éditions')
    expect(en.keyFigures?.[0]?.value).toBe('3')
    expect(en.translations?.en?.status).toBe('up-to-date')
  })

  it('la relecture EN est conservée par une édition humaine puis effacée par une retraduction', async () => {
    await payload.update({
      collection: 'projects',
      id,
      locale: 'en',
      data: { review: { reviewedAt: new Date().toISOString() } },
      overrideAccess: true,
    })
    const reviewed = await read('en')
    expect(reviewed.review?.reviewedAt).toBeTruthy()
    expect(languageCriterion(reviewed)?.ok).toBe(true)

    await payload.update({
      collection: 'projects',
      id,
      locale: 'fr',
      data: { definition: 'Définition modifiée.' },
      overrideAccess: true,
    })
    // Recalcul croisé (écriture ciblée) : la relecture EN est antérieure au nouveau texte FR.
    const stale = await read('en')
    expect(languageCriterion(stale)?.ok).toBe(false)
    expect(languageCriterion(stale)?.missing.join(' ')).toMatch(/obsolète/)
    expect(stale.name).toBe('[EN] Projet intégration')
    await runJobs()
    const en = await read('en')
    expect(en.definition).toBe('[EN] Définition modifiée.')
    expect(en.review?.reviewedAt ?? null).toBeNull()
  })

  it('enregistre les critères manquants par langue', async () => {
    const fr = await read('fr')
    expect(fr.indexStatus).toBe('noindex')
    const missing = fr.indexMissing as { criteria: { id: string; ok: boolean }[] }
    expect(missing.criteria.map((c) => c.id)).toEqual([
      'identity',
      'evidence',
      'originalValue',
      'entity',
      'language',
    ])
    expect(missing.criteria.every((c) => !c.ok)).toBe(true)
  })

  it('lecture « locale: all » : statut d’indexation par langue (sitemap)', async () => {
    const { docs } = await payload.find({
      collection: 'projects',
      locale: 'all',
      where: { id: { equals: id } },
      depth: 0,
      select: { slug: true, updatedAt: true, indexStatus: true },
      overrideAccess: true,
    })
    expect(docs[0]?.slug).toBe('test-integration-projet')
    expect(docs[0]?.indexStatus).toMatchObject({ fr: 'noindex', en: 'noindex' })
  })
})
