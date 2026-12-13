/**
 * Course entre une traduction en cours et une correction FR hors texte traduisible : la date
 * d’une étape (non localisée) corrigée pendant l’appel au fournisseur ne doit pas être
 * réécrite avec l’ancienne valeur par le job.
 * Base PostgreSQL locale migrée + TRANSLATION_PROVIDER=pseudo requis.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { getPayload, type Payload } from 'payload'

import config from '@payload-config'
import { TRANSLATION_QUEUE } from '@/hooks/translation'

/** Action exécutée pendant l’appel au fournisseur (simule une édition concurrente). */
const during: { run: (() => Promise<void>) | null } = { run: null }

vi.mock('@/lib/translation/provider', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/translation/provider')>()
  return {
    ...original,
    getTranslationProvider: () => {
      const base = original.getTranslationProvider()
      if (!base) return null
      return {
        ...base,
        translate: async (input: Parameters<typeof base.translate>[0]) => {
          const action = during.run
          during.run = null
          if (action) await action()
          return base.translate(input)
        },
      }
    },
  }
})

const hasDb = Boolean(process.env.DATABASE_URL) && process.env.TRANSLATION_PROVIDER === 'pseudo'

describe.skipIf(!hasDb)('traduction : édition concurrente d’un champ non traduit', () => {
  let payload: Payload
  let id: number

  beforeAll(async () => {
    payload = await getPayload({ config })
  })

  afterAll(async () => {
    if (id)
      await payload
        .delete({ collection: 'projects', id, overrideAccess: true })
        .catch(() => undefined)
  })

  it('conserve la date corrigée pendant la traduction et traduit le titre', async () => {
    const doc = await payload.create({
      collection: 'projects',
      locale: 'fr',
      data: {
        name: 'Projet course traduction',
        slug: 'test-integration-course',
        description: 'Description de test.',
        schemaType: 'Project',
        indexOverride: 'auto',
        active: false,
        milestones: [{ date: '2022-03-10', title: 'Étape à dater' }],
      },
      overrideAccess: true,
    })
    id = doc.id
    const rowId = doc.milestones?.[0]?.id

    // Pendant la traduction : un éditeur corrige la date (aucun nouveau job, le texte FR ne
    // change pas).
    during.run = async () => {
      await payload.update({
        collection: 'projects',
        id,
        locale: 'fr',
        data: { milestones: [{ id: rowId, date: '2022-03-11', title: 'Étape à dater' }] },
        overrideAccess: true,
      })
    }
    await payload.jobs.run({ queue: TRANSLATION_QUEUE, limit: 20 })

    const en = await payload.findByID({
      collection: 'projects',
      id,
      locale: 'en',
      fallbackLocale: false,
      depth: 0,
      overrideAccess: true,
    })
    expect(en.milestones?.[0]?.title).toBe('[EN] Étape à dater')
    expect(en.milestones?.[0]?.date?.slice(0, 10)).toBe('2022-03-11')
    const fr = await payload.findByID({
      collection: 'projects',
      id,
      locale: 'fr',
      depth: 0,
      overrideAccess: true,
    })
    expect(fr.milestones?.[0]?.date?.slice(0, 10)).toBe('2022-03-11')
    expect(fr.milestones?.[0]?.title).toBe('Étape à dater')
  })
})
