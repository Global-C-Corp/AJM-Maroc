import { describe, expect, it } from 'vitest'

import { availableLocales } from '@/lib/data/availability'
import type { Post } from '@/payload-types'

type T = Post['translations']

describe('availableLocales', () => {
  it('brouillon : aucune locale', () => {
    expect(availableLocales({ status: 'draft', translations: {} as T })).toEqual([])
  })

  it('publié : FR + traductions réalisées hors erreur', () => {
    const translations = {
      en: { status: 'up-to-date', translatedAt: '2026-01-01T00:00:00.000Z' },
      ar: { status: 'outdated', translatedAt: '2026-01-01T00:00:00.000Z' },
      he: { status: 'error', translatedAt: '2026-01-01T00:00:00.000Z' },
    } as T
    expect(availableLocales({ status: 'published', translations })).toEqual(['fr', 'en', 'ar'])
  })

  it('jamais traduite (translating) : non disponible', () => {
    const translations = { en: { status: 'translating' } } as T
    expect(availableLocales({ status: 'published', translations })).toEqual(['fr'])
  })
})
