import { describe, expect, it } from 'vitest'

import { getDictionary, locales } from '@/lib/i18n'

/**
 * Contrôle des dictionnaires d’interface : mêmes clés que la source française, aucune valeur
 * vide, aucun marqueur de travail, mêmes variables `{x}` et aucune chaîne laissée en français.
 */
type Flat = Map<string, string>

function flatten(value: unknown, prefix = '', out: Flat = new Map()): Flat {
  if (typeof value === 'string') out.set(prefix, value)
  else if (value && typeof value === 'object')
    for (const [key, child] of Object.entries(value))
      flatten(child, prefix ? `${prefix}.${key}` : key, out)
  return out
}

/** Formes plurielles CLDR propres à une langue (l’arabe a `zero`, `two`, `few`, `many`). */
const pluralKey = /\.(zero|two|few|many)$/
const pluralBase = (key: string) => key.replace(/\.(zero|one|two|few|many|other)$/, '')

/** Valeurs identiques au français par nature : nom officiel, sigle, formats techniques. */
const sameAsFrench = new Set([
  'hero.eyebrow',
  'footer.rights',
  'projectPage.sourceTypes.ajm',
  'documents.heroType',
  'documents.pdf',
  'documents.timelineLink',
  'documents.timelineLinkNoSize',
])

/**
 * Écart connu de l’anglais (hors périmètre AR/HE, signalé dans docs/content/qa-traduction-ar-he.md) :
 * ces deux libellés EN suivent encore l’ancienne rédaction française.
 */
const englishDrift = new Set(['projects.intro', 'projects.heading'])

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
const fr = flatten(getDictionary('fr'))
const frPluralBases = new Set(
  [...fr.keys()].filter((k) => /\.(one|other)$/.test(k)).map(pluralBase),
)

describe.each(locales.filter((locale) => locale !== 'fr'))('dictionnaire %s', (locale) => {
  const dict = flatten(getDictionary(locale))

  it('a exactement les clés du français (hors formes plurielles propres à la langue)', () => {
    const missing = [...fr.keys()].filter((key) => !dict.has(key))
    const extra = [...dict.keys()].filter(
      (key) => !fr.has(key) && !(pluralKey.test(key) && frPluralBases.has(pluralBase(key))),
    )
    expect(missing).toEqual([])
    expect(extra).toEqual([])
  })

  it('n’a aucune valeur vide ni marqueur de travail', () => {
    const bad = [...dict].filter(
      ([, text]) => !text.trim() || /TODO|FIXME|lorem|ipsum|\[\[|XXX|placeholder/i.test(text),
    )
    expect(bad).toEqual([])
  })

  it('garde les mêmes variables {x} que le français', () => {
    const bad = [...dict]
      .filter(([key, text]) => {
        if (locale === 'en' && englishDrift.has(key)) return false
        const source = fr.get(key) ?? fr.get(`${pluralBase(key)}.other`)
        if (source === undefined) return true
        const own = placeholders(text)
        const expected = placeholders(source)
        // Une forme plurielle autre que `other` peut écrire le nombre en toutes lettres.
        if (pluralBase(key) !== key && !key.endsWith('.other'))
          return own.some((name) => !expected.includes(name))
        return own.join() !== expected.join()
      })
      .map(([key]) => key)
    expect(bad).toEqual([])
  })
})

describe.each(['ar', 'he'] as const)(
  'dictionnaire %s (langue traduite depuis le français)',
  (locale) => {
    const dict = flatten(getDictionary(locale))

    it('ne laisse aucune chaîne identique au français', () => {
      const same = [...dict]
        .filter(([key, text]) => fr.get(key) === text && !sameAsFrench.has(key))
        .map(([key]) => key)
      expect(same).toEqual([])
    })

    it('n’emploie pas de lettres latines hors noms propres, sigles et variables', () => {
      const allowed =
        /\{\w+\}|Association Les Amis du Judaïsme Marocain|Les Amis du Judaïsme Marocain|AJM|PDF|Google Analytics 4|Google Tag Manager|ajm-maroc\.org/g
      const bad = [...dict].filter(([, text]) => /[A-Za-zÀ-ÿ]/.test(text.replace(allowed, '')))
      expect(bad).toEqual([])
    })
  },
)
