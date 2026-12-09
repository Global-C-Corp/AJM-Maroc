import { afterEach, describe, expect, it, vi } from 'vitest'

import { getSiteUrl } from '@/lib/site-url'

describe('getSiteUrl', () => {
  afterEach(() => vi.unstubAllEnvs())

  const stub = (env: Record<string, string>) => {
    for (const key of [
      'NEXT_PUBLIC_SITE_URL',
      'VERCEL_ENV',
      'VERCEL_BRANCH_URL',
      'VERCEL_URL',
      'VERCEL_PROJECT_PRODUCTION_URL',
    ])
      vi.stubEnv(key, env[key] ?? '')
  }

  it('privilégie NEXT_PUBLIC_SITE_URL, sans barre finale', () => {
    stub({
      NEXT_PUBLIC_SITE_URL: 'https://ajm-maroc.org/',
      VERCEL_ENV: 'preview',
      VERCEL_BRANCH_URL: 'x.vercel.app',
    })
    expect(getSiteUrl()).toBe('https://ajm-maroc.org')
  })

  it('utilise l’URL de branche sur une preview Vercel', () => {
    stub({
      VERCEL_ENV: 'preview',
      VERCEL_BRANCH_URL: 'ajm-git-dev.vercel.app',
      VERCEL_URL: 'ajm-abc123.vercel.app',
    })
    expect(getSiteUrl()).toBe('https://ajm-git-dev.vercel.app')
  })

  it('utilise l’URL de production du projet en production', () => {
    stub({
      VERCEL_ENV: 'production',
      VERCEL_PROJECT_PRODUCTION_URL: 'ajm-maroc.org',
      VERCEL_URL: 'ajm-abc123.vercel.app',
    })
    expect(getSiteUrl()).toBe('https://ajm-maroc.org')
  })

  it('retombe sur localhost hors Vercel', () => {
    stub({})
    expect(getSiteUrl()).toBe('http://localhost:3000')
  })
})
