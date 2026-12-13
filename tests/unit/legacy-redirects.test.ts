import { readFileSync } from 'node:fs'

import { NextRequest } from 'next/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { toInternalPath } from '@/lib/i18n/routes'
import {
  legacyEnglishPosts,
  legacyFrenchPosts,
  matchLegacy,
} from '@/lib/seo/legacy-redirects'
import { proxy } from '@/proxy'

afterEach(() => vi.unstubAllEnvs())

/** Lecteur CSV RFC 4180 (champs entre guillemets multi-lignes, `""` échappé). */
function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (c === '"') quoted = false
      else field += c
    } else if (c === '"') quoted = true
    else if (c === ',') {
      row.push(field)
      field = ''
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else field += c
  }
  if (field || row.length) rows.push([...row, field])
  const [header, ...data] = rows.filter((r) => r.some(Boolean))
  return data.map((r) => Object.fromEntries(header!.map((h, i) => [h, r[i] ?? ''])))
}

const exportRows = parseCsv(readFileSync('docs/migration/wordpress-export.csv', 'utf8')).map(
  (r) => ({
    id: Number(r.ID),
    date: r.Date!.slice(0, 10),
    path: new URL(r.Permalink!).pathname,
    empty: r.Content!.trim() === '',
    english: new URL(r.Permalink!).pathname.startsWith('/en/'),
  }),
)

const run = (path: string) => proxy(new NextRequest(new URL(path, 'https://ajm-maroc.org')))
const location = (res: Response) => {
  const value = res.headers.get('location')
  return value ? new URL(value).pathname + new URL(value).search : null
}

describe('export WordPress', () => {
  it('35 articles : 18 FR, 17 EN, tous présents dans la table', () => {
    expect(exportRows).toHaveLength(35)
    expect(exportRows.filter((r) => !r.english)).toHaveLength(18)
    expect(exportRows.filter((r) => r.english)).toHaveLength(17)
    const ids = new Set([...legacyFrenchPosts, ...legacyEnglishPosts].map((p) => p.id))
    expect(ids.size).toBe(35)
    for (const row of exportRows) expect(ids.has(row.id)).toBe(true)
  })

  it('appariement EN → FR : même date de publication', () => {
    const byId = new Map(exportRows.map((r) => [r.id, r]))
    for (const en of legacyEnglishPosts) {
      if (en.fr === null) continue
      expect(byId.get(en.id)?.date, `EN ${en.id}`).toBe(byId.get(en.fr)?.date)
    }
  })
})

describe('chaque ancienne URL : statut et destination (§7)', () => {
  const frenchSlug = new Map(legacyFrenchPosts.map((p) => [p.id, p.slug]))

  it.each(exportRows.map((r) => [r.path, r] as const))('%s', (path, row) => {
    const match = matchLegacy(path)
    if (!row.english) {
      expect(match).toEqual({
        status: 301,
        location: `/actualites/${path.split('/')[1]}/`,
        keepSearch: true,
      })
      return
    }
    const entry = legacyEnglishPosts.find((p) => p.id === row.id)!
    if (row.empty || row.id === 3256) {
      expect(entry.fr).toBeNull()
      expect(match).toEqual({ status: 410, lang: 'en' })
      return
    }
    expect(match).toEqual({
      status: 301,
      location: `/en/news/${frenchSlug.get(entry.fr!)}/`,
      keepSearch: true,
    })
  })

  it('410 exactement pour 3302, 4354 et __trashed (3256)', () => {
    const gone = exportRows.filter((r) => matchLegacy(r.path)?.status === 410).map((r) => r.id)
    expect(gone.sort()).toEqual([3256, 3302, 4354])
  })

  it('aucune chaîne : chaque cible est une URL finale servie par le site', () => {
    for (const row of exportRows) {
      const match = matchLegacy(row.path)
      if (match?.status !== 301) continue
      expect(match.location.endsWith('/')).toBe(true)
      expect(matchLegacy(match.location)).toBeNull()
      const english = match.location.startsWith('/en/')
      const rest = english ? match.location.slice(3) : match.location
      expect(toInternalPath(english ? 'en' : 'fr', rest)).not.toBeNull()
    }
  })

  it('anglais non public (D5) : l’article français, jamais une 404', () => {
    vi.stubEnv('PUBLIC_LOCALES', 'fr')
    expect(matchLegacy('/en/noche-de-mimona-2/')).toMatchObject({
      status: 301,
      location: '/actualites/noche-de-mimona/',
    })
  })
})

describe('archives WordPress (§7.3)', () => {
  it.each([
    '/category/non-classe/',
    '/category/actualites/page/2/',
    '/tag/patrimoine/',
    '/author/admin/',
    '/2016/',
    '/2019/03/',
    '/2026/02/26/',
    '/feed/',
    '/comments/feed/',
    '/noche-de-mimona/feed/',
    '/page/3/',
  ])('%s → /actualites/', (path) => {
    expect(matchLegacy(path)).toEqual({ status: 301, location: '/actualites/', keepSearch: false })
  })

  it('archives EN → archive anglaise', () => {
    expect(matchLegacy('/en/category/uncategorized/')).toMatchObject({ location: '/en/news/' })
    expect(matchLegacy('/en/feed/')).toMatchObject({ location: '/en/news/' })
  })

  it.each([
    '/',
    '/actualites/',
    '/actualites/page/2/',
    '/actualites/feed/',
    '/en/news/',
    '/projets/',
    '/2015/',
    '/2027/',
    '/2019-le-maroc-en-mouvement-inconnu/',
    '/page/',
  ])('%s : non concerné', (path) => {
    expect(matchLegacy(path)).toBeNull()
  })
})

describe('proxy', () => {
  it('301 direct, même sans barre finale (pas de 308 intermédiaire)', () => {
    const res = run('/noche-de-mimona')
    expect(res.status).toBe(301)
    expect(location(res)).toBe('/actualites/noche-de-mimona/')
    expect(location(run('/en/june-2016-morocco-today-and-tomorrow?utm_source=x'))).toBe(
      '/en/news/juin-2016-le-maroc-aujourdhui-et-demain/?utm_source=x',
    )
  })

  it('lien court /?p=<ID> → article', () => {
    const res = run('/?p=2874')
    expect(res.status).toBe(301)
    expect(location(res)).toBe('/actualites/noche-de-mimona/')
    expect(run('/?p=999999').status).not.toBe(301)
  })

  it('410 avec page minimale noindex', async () => {
    const res = run('/en/__trashed/')
    expect(res.status).toBe(410)
    expect(res.headers.get('x-robots-tag')).toBe('noindex')
    expect(await res.text()).toContain('lang="en"')
  })

  it('archive WordPress → 301 vers /actualites/ (requête abandonnée)', () => {
    const res = run('/category/non-classe/?paged=2')
    expect(res.status).toBe(301)
    expect(location(res)).toBe('/actualites/')
  })
})
