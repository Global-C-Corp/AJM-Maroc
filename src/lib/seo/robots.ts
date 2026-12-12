import type { MetadataRoute } from 'next'

import { absoluteUrl } from '@/lib/data/media'

/** Moteurs et assistants de recherche explicitement autorisés (D-06 §6.4). */
export const SEARCH_AGENTS = ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'PerplexityBot', 'ClaudeBot']

/** Admin Payload et API : jamais explorés. */
export const PRIVATE_PATHS = ['/admin', '/api']

export function isProductionSite(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.VERCEL_ENV ? env.VERCEL_ENV === 'production' : env.NODE_ENV === 'production'
}

/**
 * Politique de crawl. Les URL filtrées `?projet=` restent explorables mais portent `noindex`
 * (pas d’indexation automatique). Hors production (préprod, previews), tout est interdit.
 *
 * TODO(AJM): `Google-Extended` (usage des textes par Gemini, sans effet sur le classement Google)
 * — aucune règle tant qu’AJM n’a pas tranché.
 */
export function buildRobots(production: boolean): MetadataRoute.Robots {
  if (!production) return { rules: [{ userAgent: '*', disallow: '/' }] }
  return {
    rules: [
      ...SEARCH_AGENTS.map((userAgent) => ({ userAgent, allow: '/', disallow: PRIVATE_PATHS })),
      { userAgent: '*', allow: '/', disallow: PRIVATE_PATHS },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
