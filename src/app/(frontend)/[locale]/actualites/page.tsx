import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { SiteShell } from '@/components/layout/SiteShell'
import type { Alternates } from '@/components/layout/types'
import { EmptyState } from '@/components/news/EmptyState'
import { NewsCard } from '@/components/news/NewsCard'
import { Pagination } from '@/components/news/Pagination'
import { ProjectFilter } from '@/components/news/ProjectFilter'
import { JsonLd } from '@/components/seo/JsonLd'
import {
  countPosts,
  getPostList,
  getProjects,
  getSiteSettings,
  type ProjectSummary,
} from '@/lib/data/queries'
import { cx } from '@/lib/cx'
import { format, getDictionary, isLocale, locales, type Locale } from '@/lib/i18n'
import { homePath, newsPath } from '@/lib/i18n/routes'
import { breadcrumbJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata, ogImageFrom, type LocalizedPaths } from '@/lib/seo/metadata'

/**
 * Rendu à chaque requête : la page lit `?projet=` et `?page=`. Les données restent en cache
 * (unstable_cache + tags Payload), le rendu est donc peu coûteux.
 */
export const dynamic = 'force-dynamic'

type Params = Promise<{ locale: string }>
type SearchParams = Promise<Record<string, string | string[] | undefined>>

type Query = { projet: string | null; page: number }

function single(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

/** `?page` invalide (non entier, ≤ 0) → null (404). */
function parseQuery(sp: Record<string, string | string[] | undefined>): Query | null {
  const projet = single(sp.projet)?.trim() || null
  const rawPage = single(sp.page)
  if (rawPage === null) return { projet, page: 1 }
  if (!/^\d{1,4}$/.test(rawPage)) return null
  const page = Number(rawPage)
  return page >= 1 ? { projet, page } : null
}

/** Locales dans lesquelles l’archive contient au moins une publication (FR toujours). */
async function archiveLocales(): Promise<Locale[]> {
  const counts = await Promise.all(
    locales.map(async (l) => [l, l === 'fr' ? 1 : await countPosts(l)] as const),
  )
  return counts.filter(([, n]) => n > 0).map(([l]) => l)
}

async function resolve(locale: Locale, query: Query) {
  const projects = await getProjects(locale)
  const project: ProjectSummary | null = query.projet
    ? (projects.find((p) => p.slug === query.projet) ?? null)
    : null
  return { projects, project }
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Params
  searchParams: SearchParams
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const query = parseQuery(await searchParams)
  if (!query) return {}
  const t = getDictionary(locale)
  const [settings, available, { project }] = await Promise.all([
    getSiteSettings(locale),
    archiveLocales(),
    resolve(locale, query),
  ])
  const base = settings.newsMetaTitle || `${t.news.title} — ${settings.siteName}`
  const parts = [project ? `${project.name} — ${base}` : base]
  if (query.page > 1) parts.push(format(t.news.pageTitle, { page: query.page }))

  // Hreflang uniquement pour la page 1 non filtrée (les autres pages diffèrent selon la locale).
  const paths: LocalizedPaths =
    query.page > 1
      ? { [locale]: newsPath(locale, { page: query.page }) }
      : Object.fromEntries(available.map((l) => [l, newsPath(l)]))
  if (!paths[locale]) paths[locale] = newsPath(locale)

  return buildMetadata({
    locale,
    title: parts.join(' — '),
    description: settings.newsMetaDescription || t.news.intro,
    paths,
    image: ogImageFrom(settings.defaultOgImage),
    siteName: settings.organizationName,
    // Les URLs filtrées `?projet=` ne créent pas de page SEO indexée (canonical → archive).
    noIndex: Boolean(query.projet),
  })
}

export default async function NewsArchivePage({
  params,
  searchParams,
}: {
  params: Params
  searchParams: SearchParams
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const query = parseQuery(await searchParams)
  if (!query) notFound()

  const t = getDictionary(locale)
  const { projects, project } = await resolve(locale, query)
  // Projet inconnu ou inactif → 404 (pas de page vide indexable).
  if (query.projet && !project) notFound()

  const [list, available] = await Promise.all([
    getPostList(locale, project?.id ?? null, query.page),
    archiveLocales(),
  ])
  if (query.page > 1 && query.page > list.totalPages) notFound()

  // Sélecteur de langue : même filtre dans les autres langues, retour en page 1.
  const alternates: Alternates = Object.fromEntries(
    available.map((l) => [l, newsPath(l, { projet: project?.slug ?? null })]),
  )

  const crumbs = [
    { label: t.nav.home, href: homePath(locale) },
    { label: t.news.title, href: project ? newsPath(locale) : undefined },
    ...(project ? [{ label: project.name }] : []),
  ]

  const resultLabel = project
    ? format(list.totalDocs === 1 ? t.news.resultsForOne : t.news.resultsFor, {
        n: list.totalDocs,
        project: project.name,
      })
    : list.totalDocs === 1
      ? t.news.totalOne
      : format(t.news.total, { n: list.totalDocs })

  return (
    <SiteShell locale={locale} alternates={alternates} current="news">
      {!project && query.page === 1 ? (
        <JsonLd
          data={breadcrumbJsonLd([
            { name: crumbs[0].label, path: homePath(locale) },
            { name: t.news.title, path: newsPath(locale) },
          ])}
        />
      ) : null}

      <section aria-labelledby="news-title" className="bg-bg-muted">
        <div className="page-container pt-8 pb-10 md:pt-10 md:pb-14">
          <Breadcrumb items={crumbs} label={t.news.breadcrumb} />
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 id="news-title" className="text-display-l text-deep">
                {t.news.title}
              </h1>
              <span aria-hidden="true" className="mt-4 block h-1 w-16 rounded-full bg-accent" />
              <p className="mt-5 text-body-l text-fg-muted">{t.news.intro}</p>
            </div>
            <dl className="flex gap-8">
              <div className="flex flex-col-reverse">
                <dt className="text-label font-semibold text-fg-muted">
                  {list.totalDocs === 1 ? t.news.statPostsOne : t.news.statPosts}
                </dt>
                <dd className="font-heading text-h2 text-brand-strong">{list.totalDocs}</dd>
              </div>
              <div className="flex flex-col-reverse">
                <dt className="text-label font-semibold text-fg-muted">{t.news.statProjects}</dt>
                <dd className="font-heading text-h2 text-brand-strong">{projects.length}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <ProjectFilter projects={projects} locale={locale} selected={project?.slug ?? null} />

      <section aria-label={resultLabel} className="section-pad">
        <div className="page-container">
          <p role="status" className="mb-6 text-label font-semibold text-fg-muted">
            {resultLabel}
          </p>
          {list.docs.length ? (
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {list.docs.map((post, index) => (
                <li key={post.id} className={cx(index === 0 && 'md:col-span-2 lg:col-span-3')}>
                  <NewsCard
                    post={post}
                    locale={locale}
                    featured={index === 0}
                    headingLevel="h2"
                    priority={index === 0}
                  />
                </li>
              ))}
            </ul>
          ) : project ? (
            <EmptyState
              title={t.news.emptyTitle}
              text={t.news.emptyText}
              action={{ href: newsPath(locale), label: t.news.seeAll }}
            />
          ) : (
            <EmptyState title={t.news.title} text={t.news.emptyAll} />
          )}
          <Pagination
            locale={locale}
            page={list.page}
            totalPages={list.totalPages}
            projet={project?.slug ?? null}
          />
        </div>
      </section>
    </SiteShell>
  )
}
