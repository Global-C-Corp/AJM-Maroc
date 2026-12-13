import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { NewsArchive } from '@/components/news/NewsArchive'
import { archiveLocales } from '@/lib/data/archive'
import {
  getNewsStats,
  getPostList,
  getProjectIndexRefs,
  getProjects,
  getSiteSettings,
} from '@/lib/data/queries'
import { getDictionary, isLocale, type Locale } from '@/lib/i18n'
import { publicLocales } from '@/lib/i18n/public'
import { homePath, newsPath, projectPath } from '@/lib/i18n/routes'
import { PROJECT_PAGES_LIVE } from '@/lib/projects/pages'
import { projectLocaleState } from '@/lib/projects/view'
import { buildMetadata, ogImageFrom } from '@/lib/seo/metadata'

/**
 * Filtre par projet (D12) : URL publique `/actualites/?projet=<slug>`, réécrite par le proxy vers
 * cette route interne (inaccessible directement : `/actualites/filtre/…` → 404). ISR, aucune
 * lecture de `searchParams`. Filtre UX : `noindex, follow`, sans hreflang, hors sitemap.
 */
export function generateStaticParams() {
  return []
}

/** Toutes les publications du projet (quelques dizaines au plus) : pas de pagination. */
const FILTER_LIMIT = 200

type Params = Promise<{ locale: string; projet: string }>

async function resolve(locale: Locale, slug: string) {
  const projects = await getProjects(locale)
  return { projects, project: projects.find((p) => p.slug === slug) ?? null }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, projet } = await params
  if (!isLocale(locale)) return {}
  const t = getDictionary(locale)
  const [settings, { project }] = await Promise.all([
    getSiteSettings(locale),
    resolve(locale, projet),
  ])
  if (!project) return {}
  const base = settings.newsMetaTitle || `${t.news.title} — ${settings.siteName}`
  return buildMetadata({
    locale,
    title: `${project.name} — ${base}`,
    description: settings.newsMetaDescription || t.news.intro,
    paths: { [locale]: newsPath(locale, { projet: project.slug }) },
    image: ogImageFrom(settings.defaultOgImage),
    siteName: settings.organizationName,
    noIndex: true,
  })
}

export default async function NewsFilterPage({ params }: { params: Params }) {
  const { locale, projet } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale)
  const { projects, project } = await resolve(locale, projet)
  // Projet inconnu ou inactif → 404 (pas de page vide).
  if (!project) notFound()

  const [list, stats, available, refs] = await Promise.all([
    getPostList(locale, project.id, FILTER_LIMIT),
    getNewsStats(locale),
    archiveLocales(),
    PROJECT_PAGES_LIVE ? getProjectIndexRefs() : Promise.resolve([]),
  ])
  const ref = refs.find((r) => r.id === project.id)
  const projectPageHref =
    ref && projectLocaleState(ref, publicLocales()).available.includes(locale)
      ? projectPath(locale, project.slug)
      : null

  return (
    <NewsArchive
      locale={locale}
      alternates={Object.fromEntries(
        available.map((l) => [l, newsPath(l, { projet: project.slug })]),
      )}
      crumbs={[
        { label: t.nav.home, href: homePath(locale) },
        { label: t.news.title, href: newsPath(locale) },
        { label: project.name },
      ]}
      projects={projects}
      stats={stats}
      project={project}
      posts={list.docs}
      totalDocs={list.totalDocs}
      pagination={null}
      projectPageHref={projectPageHref}
    />
  )
}
