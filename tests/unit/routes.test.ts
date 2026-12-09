import { describe, expect, it } from 'vitest'

import { homeAnchor, homePath, newsPath, postPath, toInternalPath } from '@/lib/i18n/routes'

describe('URLs publiques', () => {
  it('le français n’a pas de préfixe', () => {
    expect(homePath('fr')).toBe('/')
    expect(newsPath('fr')).toBe('/actualites')
    expect(postPath('fr', 'jewish-days-2026')).toBe('/actualites/jewish-days-2026')
  })

  it('EN utilise /en/news, AR/HE conservent le segment source (TODO AJM)', () => {
    expect(homePath('en')).toBe('/en')
    expect(newsPath('en')).toBe('/en/news')
    expect(postPath('en', 'a')).toBe('/en/news/a')
    expect(newsPath('ar')).toBe('/ar/actualites')
    expect(postPath('he', 'a')).toBe('/he/actualites/a')
  })

  it('filtre et pagination en query string (page 1 omise)', () => {
    expect(newsPath('fr', { projet: 'madem' })).toBe('/actualites?projet=madem')
    expect(newsPath('fr', { projet: 'madem', page: 2 })).toBe('/actualites?projet=madem&page=2')
    expect(newsPath('en', { page: 1 })).toBe('/en/news')
  })

  it('ancres de la landing', () => {
    expect(homeAnchor('fr', 'projects')).toBe('/#projets')
    expect(homeAnchor('ar', 'contact')).toBe('/ar/#contact')
  })
})

describe('toInternalPath (proxy)', () => {
  it('réécrit le segment public vers le dossier interne', () => {
    expect(toInternalPath('en', '/news/abc')).toBe('/actualites/abc')
    expect(toInternalPath('fr', '/actualites')).toBe('/actualites')
    expect(toInternalPath('ar', '/actualites/abc')).toBe('/actualites/abc')
    expect(toInternalPath('en', '')).toBe('')
  })

  it('refuse le segment français sous /en (une seule URL publique)', () => {
    expect(toInternalPath('en', '/actualites/abc')).toBeNull()
  })

  it('laisse passer les autres chemins (404 via catch-all)', () => {
    expect(toInternalPath('fr', '/llms.txt')).toBe('/llms.txt')
    expect(toInternalPath('fr', '/inconnu')).toBe('/inconnu')
  })
})
