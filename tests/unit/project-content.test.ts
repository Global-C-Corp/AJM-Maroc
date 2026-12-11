import { describe, expect, it } from 'vitest'

import { httpsUrlValidator, sourceUrlValidator } from '@/fields/url'
import { projectSeeds } from '@/content/institutional'
import {
  jewishDaysContent,
  jewishDaysPartners,
  pressMediaSeeds,
  projectPostLinks,
  publicationOrder,
} from '@/content/projectContent'
import { countH2, countWords, evaluateProjectCompleteness } from '@/lib/projects/completeness'
import { DEFINITION_WORDS } from '@/lib/projects/options'

const slugs = projectSeeds.map((p) => p.slug)

describe('projets (seed D-06)', () => {
  it('11 slugs définitifs de la mission (§8.1), uniques', () => {
    expect([...slugs].sort()).toEqual(
      [
        'jewish-days',
        'madem',
        'maroc-en-mouvement',
        'projets-educatifs',
        'cooperation-academique',
        'rehabilitation',
        'spectacles',
        'fetes-juives',
        'cours-hebreu',
        'edition',
        'relations-internationales',
      ].sort(),
    )
    expect(new Set(slugs).size).toBe(11)
  })

  it('familles schema.org conformes à §8.1', () => {
    const family = Object.fromEntries(projectSeeds.map((p) => [p.slug, p.schemaType]))
    expect(family['jewish-days']).toBe('EventSeries')
    expect(family.spectacles).toBe('EventSeries')
    expect(family['fetes-juives']).toBe('EventSeries')
    expect(family['cours-hebreu']).toBe('Course')
    expect(projectSeeds.filter((p) => p.schemaType === 'Project')).toHaveLength(7)
  })

  it('rattachements et ordre de publication ne citent que des projets existants', () => {
    expect(Object.keys(projectPostLinks).sort()).toEqual([...slugs].sort())
    for (const slug of publicationOrder) expect(slugs).toContain(slug)
    const toConfirm = Object.values(projectPostLinks)
      .flat()
      .filter((l) => l.toConfirm)
    expect(toConfirm).toHaveLength(4)
  })
})

describe('Jewish Days (§8.2)', () => {
  it('définition de 48 mots, dans la cible 40–70', () => {
    const words = countWords(jewishDaysContent.definition)
    expect(words).toBe(48)
    expect(words).toBeGreaterThanOrEqual(DEFINITION_WORDS.min)
    expect(words).toBeLessThanOrEqual(DEFINITION_WORDS.max)
  })

  it('corps en 5 sections H2 formulées en questions', () => {
    expect(countH2(jewishDaysContent.body)).toBe(5)
    type Node = { type: string; children: Array<{ text?: string }> }
    const headings = (jewishDaysContent.body.root.children as Node[])
      .filter((n) => n.type === 'heading')
      .map((n) => n.children[0]?.text ?? '')
    for (const h of headings) expect(h.endsWith(' ?')).toBe(true)
  })

  it('chiffres et sources tous sourcés par une URL valide', () => {
    for (const k of jewishDaysContent.keyFigures) {
      expect(sourceUrlValidator(k.sourceUrl, { required: true })).toBe(true)
      expect(k.sourceName).toBeTruthy()
      expect(k.sourceDate).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    }
    for (const s of jewishDaysContent.sources) {
      expect(sourceUrlValidator(s.url, { required: true })).toBe(true)
    }
  })

  it('étapes liées aux articles rattachés au projet', () => {
    const linked = projectPostLinks['jewish-days'].map((l) => l.slug)
    for (const m of jewishDaysContent.milestones) expect(linked).toContain(m.postSlug)
  })

  it('5 partenaires avec rôle et période', () => {
    expect(jewishDaysPartners).toHaveLength(5)
    for (const p of jewishDaysPartners) {
      expect(p.role).toBeTruthy()
      expect(p.period).toMatch(/^20\d\d(, 20\d\d)?$/)
    }
  })

  it('reste noindex sans validation AJM ni relecture (comportement voulu)', () => {
    const result = evaluateProjectCompleteness(
      {
        name: 'Jewish Days',
        slug: 'jewish-days',
        schemaType: 'EventSeries',
        definition: jewishDaysContent.definition,
        body: jewishDaysContent.body,
        facts: { places: [...jewishDaysContent.facts.places] },
        milestones: jewishDaysContent.milestones.map((m) => ({ date: m.date, post: 1 })),
        keyFigures: [...jewishDaysContent.keyFigures],
        sources: [...jewishDaysContent.sources],
        editorialChecks: { originalValueConfirmed: false },
        review: { reviewedAt: null },
        indexOverride: 'auto',
      },
      {
        locale: 'fr',
        sourceLocale: 'fr',
        publishedPostCount: 3,
        publishedPostIds: [1],
        sourceUpdatedAt: null,
      },
    )
    expect(result.indexable).toBe(false)
    expect(result.criteria.filter((c) => !c.ok).map((c) => c.id)).toEqual([
      'originalValue',
      'language',
    ])
  })
})

describe('Presse (§8.3)', () => {
  it('6 entrées https, projets existants, aucune date devinée', () => {
    expect(pressMediaSeeds).toHaveLength(6)
    for (const item of pressMediaSeeds) {
      expect(item.url.startsWith('https://')).toBe(true)
      expect(httpsUrlValidator(item.url)).toBe(true)
      for (const slug of item.projects) expect(slugs).toContain(slug)
    }
    const undated = pressMediaSeeds.filter((i) => i.publicationDate === null).map((i) => i.name)
    expect(undated).toEqual(['Le360', 'High Atlas Foundation'])
  })
})
