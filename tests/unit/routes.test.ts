import { describe, expect, it } from 'vitest'

import {
  homeAnchor,
  homePath,
  newsPagePath,
  newsPath,
  postPath,
  projectPath,
  projectsPath,
  toInternalPath,
} from '@/lib/i18n/routes'

describe('URLs publiques (barre finale, D3)', () => {
  it('le français n’a pas de préfixe', () => {
    expect(homePath('fr')).toBe('/')
    expect(newsPath('fr')).toBe('/actualites/')
    expect(postPath('fr', 'jewish-days-2026')).toBe('/actualites/jewish-days-2026/')
    expect(projectsPath('fr')).toBe('/projets/')
    expect(projectPath('fr', 'jewish-days')).toBe('/projets/jewish-days/')
  })

  it('EN utilise /en/news et /en/projects ; AR/HE conservent les segments sources (TODO AJM)', () => {
    expect(homePath('en')).toBe('/en/')
    expect(newsPath('en')).toBe('/en/news/')
    expect(postPath('en', 'a')).toBe('/en/news/a/')
    expect(projectPath('en', 'madem')).toBe('/en/projects/madem/')
    expect(newsPath('ar')).toBe('/ar/actualites/')
    expect(postPath('he', 'a')).toBe('/he/actualites/a/')
    expect(projectsPath('he')).toBe('/he/projets/')
  })

  it('filtre en query string, pagination en vraies routes (page 1 = archive)', () => {
    expect(newsPath('fr', { projet: 'madem' })).toBe('/actualites/?projet=madem')
    expect(newsPagePath('fr', 1)).toBe('/actualites/')
    expect(newsPagePath('fr', 2)).toBe('/actualites/page/2/')
    expect(newsPagePath('en', 3)).toBe('/en/news/page/3/')
  })

  it('ancres de la landing', () => {
    expect(homeAnchor('fr', 'projects')).toBe('/#projets')
    expect(homeAnchor('ar', 'contact')).toBe('/ar/#contact')
  })
})

describe('toInternalPath (proxy)', () => {
  it('réécrit les segments publics vers les dossiers internes', () => {
    expect(toInternalPath('en', '/news/abc')).toBe('/actualites/abc')
    expect(toInternalPath('en', '/news/page/2')).toBe('/actualites/page/2')
    expect(toInternalPath('en', '/projects/madem')).toBe('/projets/madem')
    expect(toInternalPath('fr', '/actualites')).toBe('/actualites')
    expect(toInternalPath('fr', '/projets/jewish-days')).toBe('/projets/jewish-days')
    expect(toInternalPath('ar', '/actualites/abc')).toBe('/actualites/abc')
    expect(toInternalPath('en', '')).toBe('')
  })

  it('refuse les segments français sous /en (une seule URL publique)', () => {
    expect(toInternalPath('en', '/actualites/abc')).toBeNull()
    expect(toInternalPath('en', '/projets/madem')).toBeNull()
  })

  it('refuse l’accès direct à la route interne du filtre', () => {
    expect(toInternalPath('fr', '/actualites/filtre/madem')).toBeNull()
    expect(toInternalPath('en', '/news/filtre/madem')).toBeNull()
  })

  it('laisse passer les autres chemins (404 via catch-all)', () => {
    expect(toInternalPath('fr', '/llms.txt')).toBe('/llms.txt')
    expect(toInternalPath('fr', '/inconnu')).toBe('/inconnu')
  })
})
