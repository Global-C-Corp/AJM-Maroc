import { describe, expect, it } from 'vitest'

import {
  countH2,
  countWords,
  evaluateProjectCompleteness,
  type CompletenessContext,
  type ProjectCompletenessInput,
} from '@/lib/projects/completeness'

const definition48 =
  'Les Jewish Days sont une série de rencontres culturelles organisées depuis mars 2022 par l’Association Les Amis du Judaïsme Marocain (AJM) pour faire connaître le patrimoine judéo-marocain : conférences, visites guidées des lieux juifs, projections, expositions de photos, repas du Chabbat et concerts, à Tanger, Asilah et Agadir.'

const body = {
  root: {
    type: 'root',
    children: [
      {
        type: 'heading',
        tag: 'h2',
        children: [{ type: 'text', text: 'Que sont les Jewish Days ?' }],
      },
      { type: 'paragraph', children: [{ type: 'text', text: 'Texte.' }] },
    ],
  },
}

function complete(): ProjectCompletenessInput {
  return {
    name: 'Jewish Days',
    slug: 'jewish-days',
    schemaType: 'EventSeries',
    definition: definition48,
    body,
    facts: { places: [{ name: 'Tanger' }] },
    milestones: [{ date: '2022-03-10', post: 12 }],
    keyFigures: [
      {
        value: '3',
        sourceUrl: '#editions',
        sourceName: 'Comptes rendus AJM',
        sourceDate: '2024-03-09',
      },
    ],
    sources: [{ url: 'https://snrtnews.com/fr/article/x' }],
    editorialChecks: { originalValueConfirmed: true },
    review: { reviewedAt: '2026-12-11T10:00:00.000Z' },
    indexOverride: 'auto',
  }
}

const ctx = (over: Partial<CompletenessContext> = {}): CompletenessContext => ({
  locale: 'fr',
  sourceLocale: 'fr',
  publishedPostCount: 2,
  publishedPostIds: [12],
  sourceUpdatedAt: '2026-12-01T00:00:00.000Z',
  ...over,
})

const failing = (p: ProjectCompletenessInput, c = ctx()) =>
  evaluateProjectCompleteness(p, c)
    .criteria.filter((x) => !x.ok)
    .map((x) => x.id)

describe('evaluateProjectCompleteness', () => {
  it('projet complet → indexable', () => {
    const result = evaluateProjectCompleteness(complete(), ctx())
    expect(result.indexable).toBe(true)
    expect(result.criteria.every((c) => c.ok)).toBe(true)
  })

  it('identity : définition hors 40–70 mots ou slug invalide', () => {
    expect(failing({ ...complete(), definition: 'Trop court.' })).toEqual(['identity'])
    expect(failing({ ...complete(), definition: `${definition48} ${definition48}` })).toEqual([
      'identity',
    ])
    expect(failing({ ...complete(), slug: 'Jewish Days' })).toEqual(['identity'])
    expect(failing({ ...complete(), name: ' ' })).toEqual(['identity'])
  })

  it('evidence : étape sans preuve, chiffre sans source, aucune source, lieux manquants', () => {
    expect(failing({ ...complete(), milestones: [{ date: '2022-03-10', post: 99 }] })).toEqual([
      'evidence',
    ])
    expect(
      failing({ ...complete(), milestones: [{ date: '2022-03-10', sourceUrl: '/actualites/x' }] }),
    ).toEqual([])
    expect(failing({ ...complete(), milestones: [{ post: 12 }] })).toEqual(['evidence'])
    expect(
      failing({ ...complete(), keyFigures: [{ value: '50', sourceUrl: '/x', sourceName: 'AJM' }] }),
    ).toEqual(['evidence'])
    expect(failing({ ...complete(), sources: [] })).toEqual(['evidence'])
    expect(failing({ ...complete(), facts: { places: [] } })).toEqual(['evidence'])
    expect(failing({ ...complete(), schemaType: 'Project', facts: { places: [] } })).toEqual([])
  })

  it('originalValue : case AJM non cochée ou corps sans H2', () => {
    expect(failing({ ...complete(), editorialChecks: { originalValueConfirmed: false } })).toEqual([
      'originalValue',
    ])
    expect(
      failing({
        ...complete(),
        body: { root: { children: [{ type: 'heading', tag: 'h3', children: [] }] } },
      }),
    ).toEqual(['originalValue'])
  })

  it('entity : aucun article publié', () => {
    expect(failing(complete(), ctx({ publishedPostCount: 0 }))).toEqual(['entity'])
  })

  it('language : non relue, ou traduction obsolète', () => {
    expect(failing({ ...complete(), review: { reviewedAt: null } })).toEqual(['language'])
    const en = ctx({ locale: 'en', sourceUpdatedAt: '2026-12-12T00:00:00.000Z' })
    const result = evaluateProjectCompleteness(complete(), en)
    expect(result.indexable).toBe(false)
    expect(result.criteria.find((c) => c.id === 'language')?.missing[0]).toMatch(/obsolète/)
    // En français, la date de modification de la source n’invalide pas la relecture.
    expect(failing(complete(), ctx({ sourceUpdatedAt: '2026-12-12T00:00:00.000Z' }))).toEqual([])
  })

  it('force-noindex gagne toujours', () => {
    const result = evaluateProjectCompleteness(
      { ...complete(), indexOverride: 'force-noindex' },
      ctx(),
    )
    expect(result).toMatchObject({ indexable: false, override: 'force-noindex' })
  })

  it('force-index sans motif est refusé ; avec motif il s’applique', () => {
    const incomplete = { ...complete(), sources: [], indexOverride: 'force-index' }
    expect(evaluateProjectCompleteness(incomplete, ctx())).toMatchObject({
      indexable: false,
      override: 'force-index-refused',
    })
    expect(
      evaluateProjectCompleteness(
        { ...incomplete, overrideReason: 'Décision AJM du 11/12' },
        ctx(),
      ),
    ).toMatchObject({ indexable: true, override: 'force-index' })
  })

  it('force-index motivé ne lève jamais le critère de langue d’une traduction', () => {
    const forced = {
      ...complete(),
      indexOverride: 'force-index',
      overrideReason: 'Décision AJM du 11/12',
    }
    const unreviewed = { ...forced, review: { reviewedAt: null } }
    expect(evaluateProjectCompleteness(unreviewed, ctx({ locale: 'en' }))).toMatchObject({
      indexable: false,
      override: 'force-index-language',
    })
    const stale = ctx({ locale: 'en', sourceUpdatedAt: '2026-12-12T00:00:00.000Z' })
    expect(evaluateProjectCompleteness(forced, stale)).toMatchObject({
      indexable: false,
      override: 'force-index-language',
    })
    // Le français n’a pas de critère de traduction : le forçage s’y applique.
    expect(evaluateProjectCompleteness(unreviewed, ctx())).toMatchObject({
      indexable: true,
      override: 'force-index',
    })
  })
})

describe('compteurs', () => {
  it('définition Jewish Days : 48 mots (apostrophes séparées, ponctuation ignorée)', () => {
    expect(countWords(definition48)).toBe(48)
    expect(countWords('')).toBe(0)
  })
  it('H2 dans un état Lexical', () => {
    expect(countH2(body)).toBe(1)
    expect(countH2(null)).toBe(0)
  })
})
