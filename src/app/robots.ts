import type { MetadataRoute } from 'next'

import { buildRobots, isProductionSite } from '@/lib/seo/robots'

/** Règles : `buildRobots` (groupes explicites par moteur, `/admin` et `/api` exclus). */
export default function robots(): MetadataRoute.Robots {
  return buildRobots(isProductionSite())
}
