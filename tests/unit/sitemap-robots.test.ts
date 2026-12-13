import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import type { PostRef, ProjectIndexRef } from '@/lib/data/queries'

beforeAll(() => {
  process.env.NEXT_PUBLIC_SITE_URL = 'https://ajm-maroc.org'
})
afterEach(() => vi.unstubAllEnvs())

const post = (overrides: Partial<PostRef> = {}): PostRef =>
  ({
    slug: 'a',
    status: 'published',
    updatedAt: '2026-01-02T00:00:00.000Z',
    publishedAt: '2026-01-01T00:00:00.000Z',
    translations: { en: { reviewedAt: '2026-01-03T00:00:00.000Z' } },
    translationSourceUpdatedAt: '2026-01-01T00:00:00.000Z',
    seo: {},
    ...overrides,
  }) as PostRef

const project = (overrides: Partial<ProjectIndexRef> = {}): ProjectIndexRef => ({
  id: 1,
  reviewed: [],
  translated: [],
  slug: 'jewish-days',
  updatedAt: '2026-02-01T00:00:00.000Z',
  indexStatus: { fr: 'index', en: 'noindex' },
  ...overrides,
})

describe('buildSitemap (§6.3)', () => {
  const base = { locales: ['fr', 'en'] as const, archives: ['fr', 'en'] as const }

  it('accueils, archives, articles relus ; ni pagination ni filtre', async () => {
    const { buildSitemap } = await import('@/lib/seo/sitemap')
    const urls = buildSitemap({
      locales: [...base.locales],
      archives: [...base.archives],
      posts: [
        post(),
        post({ slug: 'b', translations: {} as never }),
        post({ slug: 'c', seo: { noIndex: true } }),
      ],
      projects: [],
      projectPagesLive: false,
    }).map((e) => e.url)
    expect(urls).toEqual([
      'https://ajm-maroc.org/',
      'https://ajm-maroc.org/en/',
      'https://ajm-maroc.org/actualites/',
      'https://ajm-maroc.org/en/news/',
      'https://ajm-maroc.org/actualites/a/',
      'https://ajm-maroc.org/en/news/a/',
      'https://ajm-maroc.org/actualites/b/',
    ])
    expect(urls.some((u) => u.includes('?') || u.includes('/page/'))).toBe(false)
  })

  it('traduction relue avant la dernière modification FR : hors sitemap', async () => {
    const { buildSitemap } = await import('@/lib/seo/sitemap')
    const urls = buildSitemap({
      locales: ['fr', 'en'],
      archives: ['fr'],
      posts: [post({ translationSourceUpdatedAt: '2026-02-01T00:00:00.000Z' })],
      projects: [],
      projectPagesLive: false,
    }).map((e) => e.url)
    expect(urls).toContain('https://ajm-maroc.org/actualites/a/')
    expect(urls).not.toContain('https://ajm-maroc.org/en/news/a/')
  })

  it('hreflang réciproques avec x-default FR, lastmod = updatedAt', async () => {
    const { buildSitemap } = await import('@/lib/seo/sitemap')
    const entries = buildSitemap({
      locales: ['fr', 'en'],
      archives: ['fr'],
      posts: [post()],
      projects: [],
      projectPagesLive: false,
    })
    const article = entries.find((e) => e.url === 'https://ajm-maroc.org/en/news/a/')!
    expect(article.lastModified).toEqual(new Date('2026-01-02T00:00:00.000Z'))
    expect(article.alternates?.languages).toEqual({
      fr: 'https://ajm-maroc.org/actualites/a/',
      en: 'https://ajm-maroc.org/en/news/a/',
      'x-default': 'https://ajm-maroc.org/actualites/a/',
    })
    const archive = entries.find((e) => e.url === 'https://ajm-maroc.org/actualites/')!
    expect(archive.alternates?.languages).toBeUndefined()
  })

  it('pages projet absentes tant que les gabarits ne sont pas publiés', async () => {
    const { buildSitemap } = await import('@/lib/seo/sitemap')
    const urls = buildSitemap({
      locales: ['fr', 'en'],
      archives: ['fr'],
      posts: [],
      projects: [project()],
      projectPagesLive: false,
    }).map((e) => e.url)
    expect(urls.some((u) => u.includes('/projets/'))).toBe(false)
  })

  it('pages projet : langues indexables seulement, /projets/ si au moins un projet indexable', async () => {
    vi.stubEnv('PUBLIC_LOCALES', 'fr,en')
    const { buildSitemap } = await import('@/lib/seo/sitemap')
    const urls = buildSitemap({
      locales: ['fr', 'en'],
      archives: ['fr'],
      posts: [],
      projects: [
        project(),
        project({ slug: 'madem', indexStatus: { fr: 'noindex', en: 'noindex' } }),
        project({ slug: 'cours-hebreu', indexStatus: { fr: 'index', ar: 'index' } }),
      ],
      projectPagesLive: true,
    }).map((e) => e.url)
    expect(urls).toContain('https://ajm-maroc.org/projets/')
    expect(urls).not.toContain('https://ajm-maroc.org/en/projects/')
    expect(urls).toContain('https://ajm-maroc.org/projets/jewish-days/')
    expect(urls).toContain('https://ajm-maroc.org/projets/cours-hebreu/')
    expect(urls.some((u) => u.includes('madem'))).toBe(false)
    // AR non public (D5) : jamais au sitemap.
    expect(urls.some((u) => u.includes('/ar/'))).toBe(false)
  })
})

describe('buildRobots (§6.4)', () => {
  it('production : groupes explicites, /admin et /api interdits, sitemap déclaré', async () => {
    const { buildRobots, SEARCH_AGENTS } = await import('@/lib/seo/robots')
    const robots = buildRobots(true)
    const rules = Array.isArray(robots.rules) ? robots.rules : [robots.rules]
    expect(rules.map((r) => r.userAgent)).toEqual([...SEARCH_AGENTS, '*'])
    expect(SEARCH_AGENTS).toEqual([
      'Googlebot',
      'Bingbot',
      'OAI-SearchBot',
      'PerplexityBot',
      'ClaudeBot',
    ])
    for (const rule of rules) {
      expect(rule.allow).toBe('/')
      expect(rule.disallow).toEqual(['/admin', '/api'])
    }
    expect(robots.sitemap).toBe('https://ajm-maroc.org/sitemap.xml')
    expect(JSON.stringify(robots)).not.toContain('Google-Extended')
  })

  it('hors production : tout interdit', async () => {
    const { buildRobots, isProductionSite } = await import('@/lib/seo/robots')
    expect(buildRobots(false)).toEqual({ rules: [{ userAgent: '*', disallow: '/' }] })
    expect(isProductionSite({ VERCEL_ENV: 'preview', NODE_ENV: 'production' } as never)).toBe(false)
    expect(isProductionSite({ VERCEL_ENV: 'production' } as never)).toBe(true)
  })
})
