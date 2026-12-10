import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import Link from 'next/link'

import { Frieze } from '@/components/brand/Frieze'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { SiteShell } from '@/components/layout/SiteShell'
import type { Alternates } from '@/components/layout/types'
import { EmptyState } from '@/components/news/EmptyState'
import { NewsCard } from '@/components/news/NewsCard'
import { ProjectFilter } from '@/components/news/ProjectFilter'
import { JsonLd } from '@/components/seo/JsonLd'
import {
  countPosts,
  getNewsStats,
  getPostList,
  getProjects,
  getSiteSettings,
  newsShownCount,
  type ProjectSummary,
} from '@/lib/data/queries'
import { cx } from '@/lib/cx'
import { format, getDictionary, isLocale, locales, type Locale } from '@/lib/i18n'
import { homePath, newsPath } from '@/lib/i18n/routes'
import { breadcrumbJsonLd } from '@/lib/seo/jsonld'
import { buildMetadata, ogImageFrom, type LocalizedPaths } from '@/lib/seo/metadata'

/**
 * Rendu à chaque requête : la page lit `?projet=` et `?page=` (nombre de lots affichés par
 * « Afficher plus d’actualités »). Les données restent en cache (unstable_cache + tags Payload).
 */
export const dynamic = 'force-dynamic'

type Params = Promise<{ locale: string }>
type SearchParams = Promise<Record<string, string | string[] | undefined>>

type Query = { projet: string | null; page: number }

function single(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

/** `?page` = nombre de lots affichés. Invalide (non entier, ≤ 0) → null (404). */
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

  // « Afficher plus » (`?page=N`) et filtres (`?projet=`) : états de liste non indexés, canonical
  // vers l’archive. Toutes les publications restent découvrables (liens suivis, sitemap).
  const paths: LocalizedPaths = Object.fromEntries(available.map((l) => [l, newsPath(l)]))
  if (!paths[locale]) paths[locale] = newsPath(locale)

  return buildMetadata({
    locale,
    title: parts.join(' — '),
    description: settings.newsMetaDescription || t.news.intro,
    paths,
    image: ogImageFrom(settings.defaultOgImage),
    siteName: settings.organizationName,
    noIndex: Boolean(query.projet) || query.page > 1,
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

  const [list, stats, available] = await Promise.all([
    getPostList(locale, project?.id ?? null, newsShownCount(query.page)),
    getNewsStats(locale),
    archiveLocales(),
  ])
  // Lot au-delà de la fin de la liste → 404.
  if (query.page > 1 && newsShownCount(query.page - 1) >= list.totalDocs) notFound()

  // Sélecteur de langue : même filtre dans les autres langues, liste initiale.
  const alternates: Alternates = Object.fromEntries(
    available.map((l) => [l, newsPath(l, { projet: project?.slug ?? null })]),
  )

  const crumbs = [
    { label: t.nav.home, href: homePath(locale) },
    { label: t.news.title, href: project ? newsPath(locale) : undefined },
    ...(project ? [{ label: project.name }] : []),
  ]

  const shown = list.docs.length
  const hasMore = shown < list.totalDocs
  const summary =
    list.totalDocs === 1 ? t.news.listSummaryOne : format(t.news.listSummary, { n: list.totalDocs })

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

      <section aria-labelledby="news-title" className="on-brand bg-brand text-on-brand">
        <div className="page-container grid items-end gap-x-16 gap-y-4 pt-[clamp(28px,4vw,48px)] pb-7 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <Breadcrumb items={crumbs} label={t.news.breadcrumb} className="md:col-span-2" />
          <h1 id="news-title" className="text-[clamp(2.5rem,1.6rem+3.4vw,3.875rem)] leading-[1.08]">
            {t.news.title}
          </h1>
          <div>
            <p className="max-w-[48ch] text-body-l text-on-brand-muted">{t.news.intro}</p>
            <dl className="mt-3.5 flex flex-wrap gap-x-7 gap-y-3">
              {[
                {
                  value: stats.total,
                  label: stats.total === 1 ? t.news.statPostsOne : t.news.statPosts,
                },
                { value: projects.length, label: t.news.statProjects },
                ...(stats.firstYear ? [{ value: stats.firstYear, label: t.news.statFirst }] : []),
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse">
                  <dt className="text-label font-normal text-on-brand-muted">{stat.label}</dt>
                  <dd className="font-heading text-[2.125rem] leading-none font-bold text-white">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <Frieze />
      </section>

      <ProjectFilter
        projects={projects}
        stats={stats}
        locale={locale}
        selected={project?.slug ?? null}
      />

      <section
        id="liste"
        aria-labelledby="list-title"
        className="page-container pt-7 pb-[clamp(52px,6vw,88px)]"
      >
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id="list-title" className="text-[clamp(1.5rem,1.2rem+1vw,1.875rem)] leading-[1.1]">
            {project ? project.name : t.news.listHeadingAll}
          </h2>
          {list.totalDocs ? (
            <p className="max-w-[60ch] text-label font-normal text-fg-muted">{summary}</p>
          ) : null}
        </div>

        {list.docs.length ? (
          <ul className="grid gap-x-7 gap-y-8 min-[561px]:grid-cols-2 min-[1001px]:grid-cols-3">
            {list.docs.map((post, index) => (
              <li key={post.id} className={cx(index === 0 && 'col-span-full')}>
                <NewsCard
                  post={post}
                  locale={locale}
                  layout={index === 0 ? 'feature' : 'stack'}
                  headingLevel="h3"
                  priority={index === 0}
                />
              </li>
            ))}
          </ul>
        ) : project ? (
          <EmptyState
            icon={project.icon}
            title={t.news.emptyTitle}
            text={t.news.emptyText}
            action={{ href: newsPath(locale), label: t.news.seeAll }}
          />
        ) : (
          <EmptyState title={t.news.title} text={t.news.emptyAll} />
        )}

        {list.docs.length ? (
          <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3">
            {hasMore ? (
              <Link
                href={newsPath(locale, { projet: project?.slug ?? null, page: query.page + 1 })}
                scroll={false}
                className="inline-flex min-h-12 items-center rounded-md border-[1.5px] border-brand-strong px-6 text-button text-brand-strong transition-colors hover:bg-bg-subtle"
              >
                {t.news.loadMore}
              </Link>
            ) : null}
            <p role="status" className="text-label font-normal text-fg-muted">
              {format(t.news.shownOf, { shown, total: list.totalDocs })}
            </p>
          </div>
        ) : null}
      </section>
    </SiteShell>
  )
}
