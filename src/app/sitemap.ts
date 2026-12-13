import type { MetadataRoute } from 'next'

import { archiveLocales } from '@/lib/data/archive'
import { getAllPostRefs, getProjectIndexRefs } from '@/lib/data/queries'
import { publicLocales } from '@/lib/i18n/public'
import { PROJECT_PAGES_LIVE } from '@/lib/projects/pages'
import { buildSitemap } from '@/lib/seo/sitemap'

/**
 * Généré à la demande (D17) : le build n’accède pas à la base ; les données sont en cache et
 * invalidées par les hooks Payload. Règles d’inclusion : `buildSitemap`.
 */
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, archives, projects] = await Promise.all([
    getAllPostRefs(),
    archiveLocales(),
    PROJECT_PAGES_LIVE ? getProjectIndexRefs() : Promise.resolve([]),
  ])
  return buildSitemap({
    locales: publicLocales(),
    archives,
    posts,
    projects,
    projectPagesLive: PROJECT_PAGES_LIVE,
  })
}
