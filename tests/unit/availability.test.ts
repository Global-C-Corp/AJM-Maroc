import { afterEach, describe, expect, it, vi } from 'vitest'

import { availableLocales, indexableLocales, isOutdatedTranslation } from '@/lib/data/availability'
import type { Post } from '@/payload-types'

type T = Post['translations']

afterEach(() => vi.unstubAllEnvs())

describe('availableLocales (D4 : relecture humaine obligatoire)', () => {
  it('brouillon : aucune locale', () => {
    expect(availableLocales({ status: 'draft', translations: {} as T })).toEqual([])
  })

  it('publié : FR + traductions relues uniquement', () => {
    const translations = {
      en: {
        status: 'up-to-date',
        translatedAt: '2026-01-01T00:00:00.000Z',
        reviewedAt: '2026-01-02T00:00:00.000Z',
      },
      ar: { status: 'up-to-date', translatedAt: '2026-01-01T00:00:00.000Z' },
      he: { status: 'outdated', reviewedAt: '2026-01-02T00:00:00.000Z' },
    } as T
    expect(availableLocales({ status: 'published', translations })).toEqual(['fr', 'en', 'he'])
  })

  it('traduction automatique non relue : jamais servie', () => {
    const translations = {
      en: { status: 'up-to-date', translatedAt: '2026-01-01T00:00:00.000Z' },
    } as T
    expect(availableLocales({ status: 'published', translations })).toEqual(['fr'])
  })

  it('langue non publique (D5) : exclue même relue', () => {
    vi.stubEnv('PUBLIC_LOCALES', 'fr,en')
    const translations = {
      en: { reviewedAt: '2026-01-02T00:00:00.000Z' },
      ar: { reviewedAt: '2026-01-02T00:00:00.000Z' },
    } as T
    expect(availableLocales({ status: 'published', translations })).toEqual(['fr', 'en'])
  })
})

describe('traductions obsolètes', () => {
  const post = {
    status: 'published' as const,
    translationSourceUpdatedAt: '2026-03-01T00:00:00.000Z',
    translations: {
      en: { reviewedAt: '2026-02-01T00:00:00.000Z' },
      ar: { reviewedAt: '2026-03-02T00:00:00.000Z' },
    } as T,
  }

  it('relue avant la dernière modification FR : servie mais non indexable', () => {
    expect(isOutdatedTranslation(post, 'en')).toBe(true)
    expect(isOutdatedTranslation(post, 'ar')).toBe(false)
    expect(isOutdatedTranslation(post, 'fr')).toBe(false)
    expect(availableLocales(post)).toEqual(['fr', 'en', 'ar'])
    expect(indexableLocales(post)).toEqual(['fr', 'ar'])
  })

  it('« noIndex » éditorial : aucune locale indexable', () => {
    expect(indexableLocales({ ...post, seo: { noIndex: true } })).toEqual([])
  })
})
