import { NextRequest } from 'next/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { proxy } from '@/proxy'
import { publicLocales } from '@/lib/i18n/public'

const run = (path: string) => proxy(new NextRequest(new URL(path, 'https://ajm-maroc.org')))
const location = (res: Response) => {
  const value = res.headers.get('location')
  return value ? new URL(value).pathname + new URL(value).search : null
}
const rewritten = (res: Response) => {
  const value = res.headers.get('x-middleware-rewrite')
  return value ? new URL(value).pathname + new URL(value).search : null
}

afterEach(() => vi.unstubAllEnvs())

describe('proxy : barre finale et locales', () => {
  it('ajoute la barre finale (308), sauf pour les fichiers', () => {
    const res = run('/actualites?utm_source=x')
    expect(res.status).toBe(308)
    expect(location(res)).toBe('/actualites/?utm_source=x')
    expect(rewritten(run('/llms.txt'))).toBe('/fr/llms.txt')
    expect(rewritten(run('/en/llms.txt'))).toBe('/en/llms.txt')
  })

  it('aucune redirection ouverte : un chemin `//hôte` reste sur le site', () => {
    for (const path of ['//evil.com/x', '/%2F%2Fevil.com/x', '/\\evil.com/x']) {
      const req = new NextRequest('https://ajm-maroc.org' + path)
      const value = proxy(req).headers.get('location')
      if (value) expect(new URL(value).host).toBe('ajm-maroc.org')
    }
  })

  it('/fr/… redirige vers l’URL sans préfixe, barre finale incluse', () => {
    expect(location(run('/fr'))).toBe('/')
    expect(location(run('/fr/actualites'))).toBe('/actualites/')
    expect(location(run('/fr/actualites/'))).toBe('/actualites/')
  })

  it('réécrit vers les dossiers internes', () => {
    expect(rewritten(run('/'))).toBe('/fr')
    expect(rewritten(run('/actualites/a/'))).toBe('/fr/actualites/a')
    expect(rewritten(run('/en/news/a/'))).toBe('/en/actualites/a')
    expect(rewritten(run('/en/projects/madem/'))).toBe('/en/projets/madem')
    expect(rewritten(run('/en/actualites/'))).toBe('/en/__introuvable')
    expect(rewritten(run('/actualites/filtre/madem/'))).toBe('/fr/__introuvable')
  })

  it('langue non publique → 404 (D5)', () => {
    vi.stubEnv('PUBLIC_LOCALES', 'fr,en')
    expect(rewritten(run('/ar/'))).toBe('/fr/__introuvable')
    expect(rewritten(run('/he/actualites/'))).toBe('/fr/__introuvable')
    expect(rewritten(run('/en/'))).toBe('/en')
  })
})

describe('proxy : archive (D11, D12)', () => {
  it('?page=N → 301 vers la vraie route ; page 1 → archive', () => {
    const res = run('/actualites/?page=3')
    expect(res.status).toBe(301)
    expect(location(res)).toBe('/actualites/page/3/')
    expect(location(run('/en/news/?page=1'))).toBe('/en/news/')
    expect(location(run('/actualites/?page=abc'))).toBe('/actualites/')
    expect(location(run('/actualites/page/1/'))).toBe('/actualites/')
  })

  it('?projet=<slug> → route interne du filtre ; slug invalide → 404', () => {
    expect(rewritten(run('/actualites/?projet=jewish-days'))).toBe(
      '/fr/actualites/filtre/jewish-days',
    )
    expect(rewritten(run('/en/news/?projet=madem'))).toBe('/en/actualites/filtre/madem')
    expect(rewritten(run('/actualites/?projet=..%2Fadmin'))).toBe('/fr/__introuvable')
  })

  it('pages suivantes réécrites telles quelles', () => {
    expect(rewritten(run('/actualites/page/2/'))).toBe('/fr/actualites/page/2')
  })
})

describe('publicLocales (D5)', () => {
  it('toutes les langues hors production, fr+en en production Vercel', () => {
    expect(publicLocales({ NODE_ENV: 'test' } as NodeJS.ProcessEnv)).toEqual([
      'fr',
      'en',
      'ar',
      'he',
    ])
    // Production : les quatre langues depuis la traduction intégrale AR / HE.
    expect(publicLocales({ VERCEL_ENV: 'production' } as unknown as NodeJS.ProcessEnv)).toEqual([
      'fr',
      'en',
      'ar',
      'he',
    ]) // Même test que robots.txt : hébergement hors Vercel en production, preview Vercel.
    expect(publicLocales({ NODE_ENV: 'production' } as NodeJS.ProcessEnv)).toEqual([
      'fr',
      'en',
      'ar',
      'he',
    ])
    expect(
      publicLocales({ VERCEL_ENV: 'preview', NODE_ENV: 'production' } as NodeJS.ProcessEnv),
    ).toEqual(['fr', 'en', 'ar', 'he'])
  })
  it('PUBLIC_LOCALES fixe la liste ; le français est toujours public', () => {
    expect(publicLocales({ PUBLIC_LOCALES: 'en, he' } as unknown as NodeJS.ProcessEnv)).toEqual([
      'fr',
      'en',
      'he',
    ])
    expect(publicLocales({ PUBLIC_LOCALES: 'xx' } as unknown as NodeJS.ProcessEnv)).toEqual(['fr'])
  })
})
