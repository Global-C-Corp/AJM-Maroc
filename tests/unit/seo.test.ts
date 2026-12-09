import { beforeAll, describe, expect, it } from 'vitest'

import { slugify } from '@/fields/slug'
import { sourceHash } from '@/lib/translation/hash'

beforeAll(() => {
  process.env.NEXT_PUBLIC_SITE_URL = 'https://ajm-maroc.org'
})

describe('buildAlternates', () => {
  it('canonical + hreflang uniquement pour les locales fournies, x-default = FR', async () => {
    const { buildAlternates } = await import('@/lib/seo/metadata')
    const alt = buildAlternates('en', { fr: '/actualites/a', en: '/en/news/a' })
    expect(alt?.canonical).toBe('https://ajm-maroc.org/en/news/a')
    expect(alt?.languages).toEqual({
      fr: 'https://ajm-maroc.org/actualites/a',
      en: 'https://ajm-maroc.org/en/news/a',
      'x-default': 'https://ajm-maroc.org/actualites/a',
    })
  })

  it('pas de hreflang si une seule locale', async () => {
    const { buildAlternates } = await import('@/lib/seo/metadata')
    expect(buildAlternates('fr', { fr: '/actualites/a' })?.languages).toBeUndefined()
  })
})

describe('eventJsonLd', () => {
  it('uniquement pour un événement daté et localisé', async () => {
    const { eventJsonLd } = await import('@/lib/seo/jsonld')
    const base = { title: 'Jewish Days', slug: 'jd' } as never
    expect(
      eventJsonLd({
        post: {
          ...(base as object),
          actionType: 'event',
          eventStart: '2026-03-01',
          location: 'Rabat',
        } as never,
        path: '/a',
        image: 'x',
      }),
    ).not.toBeNull()
    expect(
      eventJsonLd({
        post: { ...(base as object), actionType: 'event', eventStart: '2026-03-01' } as never,
        path: '/a',
        image: 'x',
      }),
    ).toBeNull()
    expect(
      eventJsonLd({
        post: {
          ...(base as object),
          actionType: 'publication',
          eventStart: '2026-03-01',
          location: 'Rabat',
        } as never,
        path: '/a',
        image: 'x',
      }),
    ).toBeNull()
  })
})

describe('slugify', () => {
  it('translittère et normalise', () => {
    expect(slugify('Préservation du patrimoine Judéo-Marocain')).toBe(
      'preservation-du-patrimoine-judeo-marocain',
    )
    expect(slugify('L’Édition  2026 !')).toBe('l-edition-2026')
  })
})

describe('sourceHash', () => {
  it('stable et sensible aux seuls champs traduisibles', () => {
    const a = sourceHash('projects', { name: 'Édition', description: 'x', order: 1 })
    expect(sourceHash('projects', { name: 'Édition', description: 'x', order: 2 })).toBe(a)
    expect(sourceHash('projects', { name: 'Édition', description: 'y', order: 1 })).not.toBe(a)
  })
})
