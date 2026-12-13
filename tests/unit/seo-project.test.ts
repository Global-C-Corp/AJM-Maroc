import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  projectIndexableLocales,
  projectMetaDescription,
  projectMetaTitle,
  truncateOnWord,
} from '@/lib/seo/project'

afterEach(() => vi.unstubAllEnvs())

describe('truncateOnWord', () => {
  it('texte court inchangé, espaces normalisés', () => {
    expect(truncateOnWord('  Jewish   Days ', 60)).toBe('Jewish Days')
  })

  it('coupe sur un mot, ellipse comprise dans la limite', () => {
    const out = truncateOnWord('un deux trois quatre cinq six sept huit neuf dix', 20)
    expect(out.length).toBeLessThanOrEqual(20)
    expect(out).toBe('un deux trois…')
  })

  it('ponctuation finale retirée avant l’ellipse', () => {
    expect(truncateOnWord('alpha beta, gamma delta epsilon', 13)).toBe('alpha beta…')
  })
})

describe('projectMetaTitle (§6.1)', () => {
  it('titre SEO saisi prioritaire', () => {
    expect(
      projectMetaTitle(
        {
          name: 'Jewish Days',
          familyLabel: 'Série',
          seo: { metaTitle: 'Jewish Days : patrimoine judéo-marocain | AJM' },
        },
        'fr',
      ),
    ).toBe('Jewish Days : patrimoine judéo-marocain | AJM')
  })

  it('« {nom} : {famille} | AJM » en français, deux-points collés ailleurs', () => {
    const project = { name: 'Jewish Days', familyLabel: 'Série d’événements' }
    expect(projectMetaTitle(project, 'fr')).toBe('Jewish Days : Série d’événements | AJM')
    expect(projectMetaTitle({ name: 'Jewish Days', familyLabel: 'Event series' }, 'en')).toBe(
      'Jewish Days: Event series | AJM',
    )
  })

  it('≤ 60 caractères : famille abandonnée si trop long', () => {
    const name = 'Coopération et promotion des projets éducatifs'
    const title = projectMetaTitle({ name, familyLabel: 'Programme pluriannuel' }, 'fr')
    expect(title).toBe(`${name} | AJM`)
    expect(title.length).toBeLessThanOrEqual(60)
  })

  it('sans famille : « {nom} | AJM »', () => {
    expect(projectMetaTitle({ name: 'MADEM', familyLabel: null }, 'fr')).toBe('MADEM | AJM')
  })
})

describe('projectMetaDescription (§6.1)', () => {
  it('description SEO, sinon définition coupée à 160 sur un mot, sinon texte des cartes', () => {
    expect(projectMetaDescription({ description: 'Carte', seo: { metaDescription: 'Meta' } })).toBe(
      'Meta',
    )
    const definition = `${'mot '.repeat(60)}fin`
    const out = projectMetaDescription({ description: 'Carte', definition })!
    expect(out.length).toBeLessThanOrEqual(160)
    expect(out.endsWith('mot…')).toBe(true)
    expect(projectMetaDescription({ description: 'Carte', definition: '' })).toBe('Carte')
  })
})

describe('projectIndexableLocales', () => {
  it('statut « index » et langue publique seulement (D5)', () => {
    vi.stubEnv('PUBLIC_LOCALES', 'fr,en')
    expect(
      projectIndexableLocales({ fr: 'index', en: 'index', ar: 'index', he: 'noindex' }),
    ).toEqual(['fr', 'en'])
    expect(projectIndexableLocales({ fr: 'noindex', en: 'index' })).toEqual(['en'])
  })

  it('hors français, seulement les langues relues (la page n’est servie qu’à cette condition)', () => {
    vi.stubEnv('PUBLIC_LOCALES', 'fr,en,ar,he')
    const status = { fr: 'index', en: 'index', ar: 'index', he: 'index' } as const
    expect(projectIndexableLocales(status, { reviewed: ['en'] })).toEqual(['fr', 'en'])
    expect(projectIndexableLocales(status, { reviewed: [] })).toEqual(['fr'])
  })

  it('projet non publié ou statut absent : aucune langue', () => {
    expect(projectIndexableLocales({ fr: 'index' }, { active: false })).toEqual([])
    expect(projectIndexableLocales(null)).toEqual([])
  })
})
