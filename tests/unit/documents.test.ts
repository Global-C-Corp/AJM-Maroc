import { describe, expect, it } from 'vitest'

import {
  hasYearSegment,
  isValidPublicFilename,
  PUBLIC_FILENAME_MAX,
  publicFilenameStem,
  toPublicFilename,
} from '@/lib/documents/filename'
import { parseRange } from '@/lib/documents/range'
import { config } from '@/proxy'

describe('toPublicFilename', () => {
  it('minuscules, accents retirés, espaces → tirets, préfixe et extension', () => {
    expect(toPublicFilename('Voyage d’Étude MADEM 2018.pdf')).toBe(
      'ajm-voyage-d-etude-madem-2018.pdf',
    )
    expect(toPublicFilename('  Brochure__Séville  (v2).PDF ')).toBe('ajm-brochure-seville-v2.pdf')
  })

  it('garde un préfixe ajm- existant sans le doubler', () => {
    expect(toPublicFilename('AJM-madem-programme-2016.pdf')).toBe('ajm-madem-programme-2016.pdf')
    expect(toPublicFilename('ajm_madem.pdf')).toBe('ajm-madem.pdf')
  })

  it('nom vide ou sans lettre : nom par défaut valide', () => {
    expect(toPublicFilename('')).toBe('ajm-document.pdf')
    expect(toPublicFilename('.pdf')).toBe('ajm-document.pdf')
    expect(toPublicFilename('---.pdf')).toBe('ajm-document.pdf')
    expect(toPublicFilename('AJM.pdf')).toBe('ajm-document.pdf')
  })

  it('dédoublonne avec -2, -3…', () => {
    const taken = new Set(['ajm-madem-2018.pdf', 'ajm-madem-2018-2.pdf'])
    expect(toPublicFilename('madem 2018.pdf', (n) => taken.has(n))).toBe('ajm-madem-2018-3.pdf')
  })

  it('reste dans la limite de 80 caractères, suffixe compris', () => {
    const long = `${'brochure-tres-longue-'.repeat(8)}2019.pdf`
    const name = toPublicFilename(long, (n) => !n.endsWith('-2.pdf'))
    expect(name.length).toBeLessThanOrEqual(PUBLIC_FILENAME_MAX)
    expect(name.endsWith('-2.pdf')).toBe(true)
    expect(isValidPublicFilename(name)).toBe(true)
  })
})

describe('publicFilenameStem', () => {
  it('est contenu dans tous les candidats, même quand la base longue est tronquée', () => {
    const original = `${'programme officiel du festival '.repeat(4)}2018.pdf`
    const stem = publicFilenameStem(original)
    const candidates = ['', '-2', '-10', '-999'].map((suffix) => {
      let n = 0
      const target = suffix ? Number(suffix.slice(1)) : 1
      return toPublicFilename(original, () => ++n < target)
    })
    for (const candidate of candidates) {
      expect(candidate.length).toBeLessThanOrEqual(PUBLIC_FILENAME_MAX)
      expect(candidate.startsWith(stem)).toBe(true)
    }
    expect(candidates[1]).toMatch(/-2\.pdf$/)
    expect(candidates[3]).toMatch(/-999\.pdf$/)
  })

  it('nom court : la base entière', () => {
    expect(publicFilenameStem('Brochure MADEM 2018.pdf')).toBe('ajm-brochure-madem-2018')
  })
})

describe('motif du nom public', () => {
  it('accepte la forme ajm-[projet]-[sujet]-[année].pdf', () => {
    expect(isValidPublicFilename('ajm-madem-voyage-etude-2018.pdf')).toBe(true)
  })

  it.each([
    '../x.pdf',
    'x.PDF',
    'ajm_madem.pdf',
    'ajm-.pdf',
    'ajm-madem.PDF',
    'ajm-madem--2018.pdf',
    'ajm-madem-2018.pdf/',
    'ajm-madem/2018.pdf',
    'madem-2018.pdf',
    'ajm-mådem.pdf',
    `ajm-${'a'.repeat(80)}.pdf`,
  ])('refuse %s', (value) => {
    expect(isValidPublicFilename(value)).toBe(false)
  })

  it('repère une année sur 4 chiffres (avertissement admin)', () => {
    expect(hasYearSegment('ajm-madem-voyage-2018.pdf')).toBe(true)
    expect(hasYearSegment('ajm-madem-2018-programme.pdf')).toBe(true)
    expect(hasYearSegment('ajm-madem-programme.pdf')).toBe(false)
    expect(hasYearSegment('ajm-madem-20180.pdf')).toBe(false)
  })
})

describe('parseRange', () => {
  const size = 1000
  it('plage simple, ouverte, suffixe', () => {
    expect(parseRange('bytes=0-99', size)).toEqual({ start: 0, end: 99 })
    expect(parseRange('bytes=900-', size)).toEqual({ start: 900, end: 999 })
    expect(parseRange('bytes=-100', size)).toEqual({ start: 900, end: 999 })
    expect(parseRange('bytes=990-2000', size)).toEqual({ start: 990, end: 999 })
  })

  it('hors limites : non satisfiable', () => {
    expect(parseRange('bytes=1000-', size)).toBe('unsatisfiable')
    expect(parseRange('bytes=-0', size)).toBe('unsatisfiable')
  })

  it('absent, multiple ou invalide : réponse complète', () => {
    expect(parseRange(null, size)).toBeNull()
    expect(parseRange('bytes=0-1,5-9', size)).toBeNull()
    expect(parseRange('items=0-1', size)).toBeNull()
    expect(parseRange('bytes=50-10', size)).toBeNull()
  })
})

describe('/documents/ : proxy et robots', () => {
  const matcher = new RegExp(`^${config.matcher[0]}$`)

  it('le proxy ne traite pas /documents/ (ni langue, ni barre finale)', () => {
    expect(matcher.test('/documents/ajm-madem-voyage-etude-2018.pdf')).toBe(false)
    expect(matcher.test('/documents/ajm-madem-voyage-etude-2018.pdf/')).toBe(false)
    expect(matcher.test('/projets/madem/')).toBe(true)
    expect(matcher.test('/documentation')).toBe(true)
  })

  it('robots.txt n’interdit pas /documents/', async () => {
    const { buildRobots } = await import('@/lib/seo/robots')
    const robots = buildRobots(true)
    const rules = Array.isArray(robots.rules) ? robots.rules : [robots.rules]
    for (const rule of rules) {
      const disallow = ([] as string[]).concat(rule.disallow ?? [])
      expect(disallow.some((path) => '/documents/x.pdf'.startsWith(path))).toBe(false)
    }
  })
})
