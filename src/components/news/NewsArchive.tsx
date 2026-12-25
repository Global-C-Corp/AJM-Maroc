import Link from 'next/link'
import type { ReactNode } from 'react'

import { Frieze } from '@/components/brand/Frieze'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { SiteShell } from '@/components/layout/SiteShell'
import type { Alternates } from '@/components/layout/types'
import { EmptyState } from '@/components/news/EmptyState'
import { NewsCard } from '@/components/news/NewsCard'
import { Pagination } from '@/components/news/Pagination'
import { ProjectFilter } from '@/components/news/ProjectFilter'
import type { NewsStats, PostCard, ProjectSummary } from '@/lib/data/queries'
import { cx } from '@/lib/cx'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { newsPath } from '@/lib/i18n/routes'

type Crumb = { label: string; href?: string }

/**
 * Vue commune de l’archive : page 1, pages suivantes (`/page/<n>/`) et filtre par projet.
 * Rendu serveur, sans état : chaque URL est une page HTML complète (ISR).
 */
export function NewsArchive({
  locale,
  alternates,
  crumbs,
  projects,
  stats,
  project,
  posts,
  totalDocs,
  pagination,
  jsonLd,
  projectPageHref,
}: {
  locale: Locale
  alternates: Alternates
  crumbs: Crumb[]
  projects: ProjectSummary[]
  stats: NewsStats
  /** Projet filtré (route interne `filtre/<slug>`), sinon archive complète. */
  project: ProjectSummary | null
  posts: PostCard[]
  totalDocs: number
  /** Archive complète uniquement. La page 1 met la première carte en avant. */
  pagination: { page: number; pageCount: number } | null
  jsonLd?: ReactNode
  /** Archive filtrée : page du projet si elle est servie dans la langue (D-06, §5.3). */
  projectPageHref?: string | null
}) {
  const t = getDictionary(locale)
  const featureFirst = !project && pagination?.page === 1
  const summary =
    totalDocs === 1 ? t.news.listSummaryOne : format(t.news.listSummary, { n: totalDocs })
  const heading = project
    ? project.name
    : pagination && pagination.page > 1
      ? `${t.news.listHeadingAll} — ${format(t.news.pageTitle, { page: pagination.page })}`
      : t.news.listHeadingAll

  return (
    <SiteShell locale={locale} alternates={alternates} current="news">
      {jsonLd}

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
                  <dd className="font-heading text-[2.125rem] leading-none font-semibold text-white">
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
            {heading}
          </h2>
          {totalDocs ? (
            <p className="max-w-[60ch] text-label font-normal text-fg-muted">{summary}</p>
          ) : null}
          {projectPageHref ? (
            <Link
              href={projectPageHref}
              className="inline-flex min-h-11 items-center gap-1.5 text-body-s font-semibold text-brand-strong underline underline-offset-[3px]"
            >
              {t.projectPage.seeProject}
              <span aria-hidden="true" className="directional-icon inline-block">
                →
              </span>
            </Link>
          ) : null}
        </div>

        {posts.length ? (
          <ul className="grid gap-x-7 gap-y-8 min-[561px]:grid-cols-2 min-[1001px]:grid-cols-3">
            {posts.map((post, index) => (
              <li key={post.id} className={cx(featureFirst && index === 0 && 'col-span-full')}>
                <NewsCard
                  post={post}
                  locale={locale}
                  layout={featureFirst && index === 0 ? 'feature' : 'stack'}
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

        {pagination ? (
          <Pagination locale={locale} page={pagination.page} pageCount={pagination.pageCount} />
        ) : null}
      </section>
    </SiteShell>
  )
}
