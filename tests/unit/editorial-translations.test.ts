import fs from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { listEntryIds, translationsDir } from '@/lib/translation/applyEditorial'
import {
  editorialLocales,
  fieldProblem,
  segmentProblems,
  type MediaEntries,
  type PartnerEntries,
  type PostEntry,
  type ProjectEntry,
  type SiteSettingsEntry,
} from '@/lib/translation/editorial'

/**
 * Contrôle des traductions éditoriales AR / HE versionnées (`content/translations/`) : même
 * découpage que l’instantané FR, aucun champ manquant ou inventé, aucun reste de français
 * hors noms propres, sigles et titres d’œuvres cités dans leur langue d’origine.
 */
const dir = translationsDir()
const read = <T>(...parts: string[]): T =>
  JSON.parse(fs.readFileSync(path.join(dir, ...parts), 'utf8')) as T

type Arrays = Record<string, Record<string, Record<string, string | null>>>

function problems(
  sourceFields: Record<string, string | null>,
  targetFields: Record<string, string | null>,
  sourceArrays: Arrays = {},
  targetArrays: Arrays = {},
): string[] {
  const out = Object.keys(sourceFields)
    .map((key) => fieldProblem(key, sourceFields[key], targetFields[key] ?? null))
    .filter((p): p is string => Boolean(p))
  if (Object.keys(targetFields).sort().join() !== Object.keys(sourceFields).sort().join())
    out.push('clés de champs différentes du FR')
  for (const [key, rows] of Object.entries(sourceArrays)) {
    const target = targetArrays[key] ?? {}
    if (Object.keys(target).sort().join() !== Object.keys(rows).sort().join())
      out.push(`${key} : lignes différentes du FR`)
    for (const [rowId, row] of Object.entries(rows))
      for (const [k, fr] of Object.entries(row)) {
        const p = fieldProblem(`${key}[${rowId}].${k}`, fr, target[rowId]?.[k] ?? null)
        if (p) out.push(p)
      }
  }
  for (const key of Object.keys(targetArrays))
    if (!(key in sourceArrays)) out.push(`${key} : tableau absent du FR`)
  return out
}

/** Textes latins autorisés dans une page AR / HE : nom officiel, marques, titres d’œuvres. */
const allowedLatin = [
  'Association Les Amis du Judaïsme Marocain',
  'Les Amis du Judaïsme Marocain',
  'Une Histoire Juive du Maroc',
  'LE 360',
]
const frenchWords =
  /(?<![\p{L}’'])(le|la|les|des|du|une|est|sont|dans|pour|avec|sur|par|qui|que|et|aux|cette|nous|vous|été)(?![\p{L}’'])/iu
const markers = /TODO|FIXME|lorem|ipsum|\[\[|\?\?\?|XXX/i

function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out))
  else if (value && typeof value === 'object')
    for (const [key, v] of Object.entries(value)) if (key !== 'slug') strings(v, out)
  return out
}

function textIssues(locale: string, value: unknown): string[] {
  const foreignScript = locale === 'ar' ? /[\u0590-\u05FF]/ : /[\u0600-\u06FF]/
  const issues: string[] = []
  for (const text of strings(value)) {
    if (markers.test(text)) issues.push(`marqueur de travail : ${text.slice(0, 60)}`)
    if (foreignScript.test(text)) issues.push(`écriture d’une autre langue : ${text.slice(0, 60)}`)
    const latin = allowedLatin.reduce((t, name) => t.split(name).join(' '), text)
    for (const run of latin.match(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ’'\- ]*[A-Za-zÀ-ÿ]/g) ?? [])
      if (frenchWords.test(run)) issues.push(`français résiduel : « ${run.slice(0, 60)} »`)
  }
  return issues
}

describe.each(editorialLocales)('traductions éditoriales %s', (locale) => {
  it.each(listEntryIds(dir, 'posts'))('actualité %i : complète et alignée sur le FR', (id) => {
    const source = read<PostEntry>('source', 'posts', `${id}.json`)
    const target = read<PostEntry>(locale, 'posts', `${id}.json`)
    expect([target.id, target.slug]).toEqual([source.id, source.slug])
    expect([
      ...problems(source.fields, target.fields, source.arrays as Arrays, target.arrays as Arrays),
      ...segmentProblems(source.richContent, target.richContent),
      ...textIssues(locale, target),
    ]).toEqual([])
  })

  it.each(listEntryIds(dir, 'projects'))('projet %i : complet et aligné sur le FR', (id) => {
    const source = read<ProjectEntry>('source', 'projects', `${id}.json`)
    const target = read<ProjectEntry>(locale, 'projects', `${id}.json`)
    expect([target.id, target.slug]).toEqual([source.id, source.slug])
    expect([
      ...problems(source.fields, target.fields, source.arrays as Arrays, target.arrays as Arrays),
      ...segmentProblems(source.body, target.body),
      ...textIssues(locale, target),
    ]).toEqual([])
  })

  it('médias, partenaires et réglages SEO : complets', () => {
    const issues: string[] = []
    const media = [
      read<MediaEntries>('source', 'media.json'),
      read<MediaEntries>(locale, 'media.json'),
    ]
    for (const [id, fr] of Object.entries(media[0]))
      issues.push(...problems(fr, media[1][id] ?? {}).map((p) => `media/${id} ${p}`))
    const partners = [
      read<PartnerEntries>('source', 'partners.json'),
      read<PartnerEntries>(locale, 'partners.json'),
    ]
    for (const [id, fr] of Object.entries(partners[0]))
      issues.push(...problems(fr, partners[1][id] ?? {}).map((p) => `partners/${id} ${p}`))
    issues.push(
      ...problems(
        read<SiteSettingsEntry>('source', 'site-settings.json'),
        read<SiteSettingsEntry>(locale, 'site-settings.json'),
      ),
    )
    issues.push(...textIssues(locale, [media[1], partners[1], read(locale, 'site-settings.json')]))
    expect(Object.keys(media[1]).sort()).toEqual(Object.keys(media[0]).sort())
    expect(Object.keys(partners[1]).sort()).toEqual(Object.keys(partners[0]).sort())
    expect(issues).toEqual([])
  })
})
