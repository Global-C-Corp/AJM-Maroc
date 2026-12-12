import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { NewsArchive } from '@/components/news/NewsArchive'
import { JsonLd } from '@/components/seo/JsonLd'
import { archiveLocales } from '@/lib/data/archive'
import { absoluteUrl } from '@/lib/data/media'
import {
  getNewsStats,
  getPostList,
  getProjects,
  getSiteSettings,
  newsPageCount,
  NEWS_FIRST_PAGE,
} from '@/lib/data/queries'
import { getDictionary, isLocale } from '@/lib/i18n'
import { homePath, newsPath } from '@/lib/i18n/routes'
import { breadcrumb, graph, webPage } from '@/lib/seo/jsonld'
import { buildMetadata, ogImageFrom, type LocalizedPaths } from '@/lib/seo/metadata'

/**
 * Archive, page 1 (ISR) : aucune lecture de `searchParams`. `?page=N` est redirigé par le proxy
 * vers `/actualites/page/N/` ; `?projet=` est réécrit vers la route interne `filtre/<slug>`.
 */
type Params = Promise<{ locale: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDictionary(locale)
  const [settings, available] = await Promise.all([getSiteSettings(locale), archiveLocales()])
  const paths: LocalizedPaths = Object.fromEntries(available.map((l) => [l, newsPath(l)]))
  if (!paths[locale]) paths[locale] = newsPath(locale)
  return buildMetadata({
    locale,
    title: settings.newsMetaTitle || `${t.news.title} — ${settings.siteName}`,
    description: settings.newsMetaDescription || t.news.intro,
    paths,
    image: ogImageFrom(settings.defaultOgImage),
    siteName: settings.organizationName,
  })
}

export default async function NewsArchivePage({ params }: { params: Params }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale)
  const [projects, list, stats, available] = await Promise.all([
    getProjects(locale),
    getPostList(locale, null, NEWS_FIRST_PAGE),
    getNewsStats(locale),
    archiveLocales(),
  ])
  const pageUrl = absoluteUrl(newsPath(locale))

  return (
    <NewsArchive
      locale={locale}
      alternates={Object.fromEntries(available.map((l) => [l, newsPath(l)]))}
      crumbs={[{ label: t.nav.home, href: homePath(locale) }, { label: t.news.title }]}
      projects={projects}
      stats={stats}
      project={null}
      posts={list.docs}
      totalDocs={list.totalDocs}
      pagination={{ page: 1, pageCount: newsPageCount(list.totalDocs) }}
      jsonLd={
        <JsonLd
          data={graph(
            webPage({
              type: 'CollectionPage',
              url: pageUrl,
              name: t.news.title,
              description: t.news.intro,
              locale,
              breadcrumbId: `${pageUrl}#breadcrumb`,
            }),
            breadcrumb(
              [
                { name: t.nav.home, path: homePath(locale) },
                { name: t.news.title, path: newsPath(locale) },
              ],
              `${pageUrl}#breadcrumb`,
            ),
          )}
        />
      }
    />
  )
}
