import type { MetadataRoute } from 'next'

import { absoluteUrl } from '@/lib/data/media'

/**
 * Politique de crawl explicite. Admin Payload et API exclus.
 * Les URLs filtrées `?projet=` restent explorables mais portent `noindex` (pas d’indexation automatique).
 * Hors production (préprod, previews), tout est interdit.
 */
export default function robots(): MetadataRoute.Robots {
  const production = process.env.VERCEL_ENV
    ? process.env.VERCEL_ENV === 'production'
    : process.env.NODE_ENV === 'production'
  if (!production) {
    return { rules: [{ userAgent: '*', disallow: '/' }] }
  }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }],
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
