import { describe, expect, it } from 'vitest'

import {
  contactHref,
  hasUpcomingMilestone,
  isExternalUrl,
  linkedPostPath,
  projectCities,
  projectFamilyLabel,
  projectLocaleState,
  relationId,
  safeHref,
  sortedMilestones,
} from '@/lib/projects/view'
import type { Project } from '@/payload-types'

type Milestone = NonNullable<Project['milestones']>[number]

describe('projectLocaleState', () => {
  const shown = ['fr', 'en', 'ar', 'he'] as const

  it('sert toujours le français', () => {
    expect(projectLocaleState({ reviewed: [], translated: [] }, [...shown])).toEqual({
      available: ['fr'],
      inReview: [],
    })
  })

  it('sert une traduction relue ; une traduction non relue est « en relecture »', () => {
    const state = projectLocaleState({ reviewed: ['en'], translated: ['en', 'ar'] }, [...shown])
    expect(state.available).toEqual(['fr', 'en'])
    expect(state.inReview).toEqual(['ar'])
  })

  it('ignore les langues non publiques (D5)', () => {
    const state = projectLocaleState({ reviewed: ['en', 'ar'], translated: ['he'] }, ['fr', 'en'])
    expect(state.available).toEqual(['fr', 'en'])
    expect(state.inReview).toEqual([])
  })

  it('sans référence, seul le français est disponible', () => {
    expect(projectLocaleState(null, ['fr', 'en']).available).toEqual(['fr'])
  })
})

describe('linkedPostPath', () => {
  const post = {
    slug: 'jewish-days-of-tangier',
    status: 'published',
    translations: { en: { reviewedAt: '2026-01-01T00:00:00.000Z' } },
  }

  it('renvoie l’article dans la langue de la page s’il y est public', () => {
    expect(linkedPostPath(post, 'en')).toBe('/en/news/jewish-days-of-tangier/')
  })

  it('sinon renvoie l’original français', () => {
    expect(linkedPostPath(post, 'ar')).toBe('/actualites/jewish-days-of-tangier/')
  })

  it('ignore un article non publié ou non peuplé', () => {
    expect(linkedPostPath({ ...post, status: 'draft' }, 'fr')).toBeNull()
    expect(linkedPostPath(12, 'fr')).toBeNull()
    expect(linkedPostPath(null, 'fr')).toBeNull()
  })
})

describe('étapes', () => {
  const m = (date: string, endDate?: string): Milestone => ({ date, endDate, title: date })

  it('trie par date de début', () => {
    const sorted = sortedMilestones({
      milestones: [m('2023-06-08'), m('2022-03-10'), m('2023-03-16')],
    })
    expect(sorted.map((x) => x.date)).toEqual(['2022-03-10', '2023-03-16', '2023-06-08'])
  })

  it('détecte une étape à venir (fin, sinon début)', () => {
    const now = new Date('2023-06-09T12:00:00Z')
    expect(hasUpcomingMilestone([m('2023-06-08', '2023-06-10')], now)).toBe(true)
    expect(hasUpcomingMilestone([m('2023-06-08')], now)).toBe(false)
    expect(hasUpcomingMilestone([], now)).toBe(false)
  })
})

describe('projectCities', () => {
  it('reprend la ville, sinon le nom du lieu, sans doublon', () => {
    expect(
      projectCities({
        facts: {
          places: [
            { name: 'Synagogue du Kahal', city: 'Asilah' },
            { name: 'Tanger' },
            { name: 'Cimetière', city: 'Tanger' },
            { name: '  ' },
          ],
        },
      }),
    ).toEqual(['Asilah', 'Tanger'])
  })
})

describe('liens sûrs', () => {
  it('accepte http(s) seulement comme lien externe', () => {
    expect(isExternalUrl('https://snrtnews.com/fr/article/x')).toBe(true)
    expect(isExternalUrl('javascript:alert(1)')).toBe(false)
    expect(isExternalUrl('//evil.example')).toBe(false)
  })

  it('accepte une ancre ou un chemin du site, refuse le reste', () => {
    expect(safeHref('#editions')).toBe('#editions')
    expect(safeHref('/actualites/jewish-days-of-tangier/')).toBe(
      '/actualites/jewish-days-of-tangier/',
    )
    expect(safeHref('//evil.example/')).toBeNull()
    expect(safeHref('javascript:alert(1)')).toBeNull()
    expect(safeHref('data:text/html,x')).toBeNull()
    expect(safeHref('#')).toBeNull()
    expect(safeHref(null)).toBeNull()
  })
})

describe('contactHref (D15)', () => {
  it('pré-remplit sujet et projet vers le formulaire de l’accueil', () => {
    expect(contactHref('/', 'partnership', 'jewish-days')).toBe(
      '/?sujet=partnership&projet=jewish-days#contact',
    )
    expect(contactHref('/en/', 'general', 'madem')).toBe('/en/?sujet=general&projet=madem#contact')
  })
})

describe('relationId', () => {
  it('identifiant brut ou document peuplé ; cible supprimée → null', () => {
    expect(relationId(7)).toBe(7)
    expect(relationId({ id: 7 })).toBe(7)
    expect(relationId(null)).toBeNull()
    expect(relationId(undefined)).toBeNull()
  })
})

describe('projectFamilyLabel', () => {
  it('libellé saisi prioritaire, sinon libellé de la famille schema.org dans la langue', () => {
    expect(projectFamilyLabel({ familyLabel: ' Festival ', schemaType: 'EventSeries' }, 'fr')).toBe(
      'Festival',
    )
    expect(projectFamilyLabel({ familyLabel: null, schemaType: 'EventSeries' }, 'fr')).toBe(
      'Série d’événements',
    )
    expect(projectFamilyLabel({ familyLabel: '', schemaType: 'Course' }, 'en')).toBe('Course')
    expect(projectFamilyLabel({ familyLabel: null }, 'fr')).toBeNull()
  })
})

describe('dates d’étape selon la précision', () => {
  it('jour (plage), mois, année ; jamais de jour inventé', async () => {
    const { formatMilestoneDate, partialIsoDate } = await import('@/lib/format')
    const d = (iso: string) => `${iso}T12:00:00.000Z`
    expect(formatMilestoneDate(d('2023-06-01'), null, 'month', 'fr')).toBe('juin 2023')
    expect(formatMilestoneDate(d('2021-01-01'), d('2022-01-01'), 'year', 'fr')).toBe('2021–2022')
    expect(formatMilestoneDate(d('2023-05-08'), null, 'day', 'fr')).toBe('8 mai 2023')
    expect(formatMilestoneDate(d('2023-05-08'), null, null, 'fr')).toBe('8 mai 2023')
    expect(partialIsoDate(d('2023-06-01'), 'month')).toBe('2023-06')
    expect(partialIsoDate(d('2021-01-01'), 'year')).toBe('2021')
    expect(partialIsoDate(d('2023-05-08'), 'day')).toBe('2023-05-08')
    expect(partialIsoDate(null, 'day')).toBeUndefined()
  })
})
