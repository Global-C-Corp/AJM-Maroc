import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { NewsArchive } from '@/components/news/NewsArchive'
import { archivePageLocales, parsePageParam } from '@/lib/data/archive'
import {
  getNewsStats,
  getPostList,
  getProjects,
  getSiteSettings,
  newsPageCount,
  newsShownCount,
} from '@/lib/data/queries'
import { format, getDictionary, isLocale } from '@/lib/i18n'
import { homePath, newsPagePath, newsPath } from '@/lib/i18n/routes'
import { buildMetadata, ogImageFrom, type LocalizedPaths } from '@/lib/seo/metadata'

/**
 * Pages 2… de l’archive (D11) : vraies routes explorables, `index, follow`, canonical propre,
 * hors sitemap. ISR à la demande ; au-delà de la dernière page → 404.
 */
export function generateStaticParams() {
  return []
}

type Params = Promise<{ locale: string; n: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, n } = await params
  const page = parsePageParam(n)
  if (!isLocale(locale) || !page) return {}
  const t = getDictionary(locale)
  const [settings, available] = await Promise.all([
    getSiteSettings(locale),
    archivePageLocales(page),
  ])
  const paths: LocalizedPaths = Object.fromEntries(available.map((l) => [l, newsPagePath(l, page)]))
  if (!paths[locale]) paths[locale] = newsPagePath(locale, page)
  const base = settings.newsMetaTitle || `${t.news.title} — ${settings.siteName}`
  return buildMetadata({
    locale,
    title: `${base} — ${format(t.news.pageTitle, { page })}`,
    description: settings.newsMetaDescription || t.news.intro,
    paths,
    image: ogImageFrom(settings.defaultOgImage),
    siteName: settings.organizationName,
  })
}

export default async function NewsArchivePageN({ params }: { params: Params }) {
  const { locale, n } = await params
  const page = parsePageParam(n)
  if (!isLocale(locale) || !page) notFound()
  const t = getDictionary(locale)

  const [projects, list, stats, available] = await Promise.all([
    getProjects(locale),
    getPostList(locale, null, newsShownCount(page)),
    getNewsStats(locale),
    archivePageLocales(page),
  ])
  const pageCount = newsPageCount(list.totalDocs)
  if (page > pageCount) notFound()

  return (
    <NewsArchive
      locale={locale}
      alternates={Object.fromEntries(available.map((l) => [l, newsPagePath(l, page)]))}
      crumbs={[
        { label: t.nav.home, href: homePath(locale) },
        { label: t.news.title, href: newsPath(locale) },
        { label: format(t.news.pageTitle, { page }) },
      ]}
      projects={projects}
      stats={stats}
      project={null}
      posts={list.docs.slice(newsShownCount(page - 1))}
      totalDocs={list.totalDocs}
      pagination={{ page, pageCount }}
    />
  )
}
