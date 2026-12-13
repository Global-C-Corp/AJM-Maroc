import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Frieze } from '@/components/brand/Frieze'
import { ProjectWindow } from '@/components/home/ProjectCard'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { SiteShell } from '@/components/layout/SiteShell'
import { JsonLd } from '@/components/seo/JsonLd'
import { absoluteUrl } from '@/lib/data/media'
import {
  getProjectIndexRefs,
  getProjectList,
  getSiteSettings,
  type ProjectListItem,
} from '@/lib/data/queries'
import { format, getDictionary, isLocale, localeMeta, type Locale } from '@/lib/i18n'
import { publicLocales } from '@/lib/i18n/public'
import { homePath, projectPath, projectsPath } from '@/lib/i18n/routes'
import { PROJECT_PAGES_LIVE } from '@/lib/projects/pages'
import { projectFamilyLabel, projectLocaleState } from '@/lib/projects/view'
import { breadcrumb, graph, itemList, webPage } from '@/lib/seo/jsonld'
import { buildMetadata, ogImageFrom } from '@/lib/seo/metadata'
import { projectIndexableLocales, truncateOnWord } from '@/lib/seo/project'

type Params = Promise<{ locale: string }>

/**
 * Projets servis par langue : le français toujours, une autre langue publique seulement pour les
 * traductions relues (D4/D5). L’index n’est indexable que s’il liste au moins une page indexable.
 */
async function load(rawLocale: string) {
  if (!PROJECT_PAGES_LIVE || !isLocale(rawLocale)) return null
  const locale: Locale = rawLocale
  const shown = publicLocales()
  if (!shown.includes(locale)) return null
  const [refs, list] = await Promise.all([getProjectIndexRefs(), getProjectList(locale)])
  const bySlug = new Map(refs.map((ref) => [ref.slug, ref]))
  // Projet publié : listé et lié s’il est servi dans la langue. Projet non publié : listé sans
  // lien (§5.2), en français seulement (aucun texte traduit non relu n’est affiché).
  const servedIn = (l: Locale) =>
    list.flatMap((project): Array<ProjectListItem & { href: string | null }> => {
      if (!project.active) return l === 'fr' ? [{ ...project, href: null }] : []
      const ref = bySlug.get(project.slug)
      if (!ref || !projectLocaleState(ref, shown).available.includes(l)) return []
      return [{ ...project, href: projectPath(l, project.slug) }]
    })
  const indexableIn = (l: Locale) =>
    refs.some((ref) =>
      projectIndexableLocales(ref.indexStatus, { reviewed: ref.reviewed }).includes(l),
    )
  return { locale, shown, projects: servedIn(locale), indexableIn }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const loaded = await load(rawLocale)
  if (!loaded) return {}
  const { locale, shown, projects, indexableIn } = loaded
  const t = getDictionary(locale)
  const settings = await getSiteSettings(locale)
  const indexable = shown.filter(indexableIn)
  const noIndex = !indexable.includes(locale)
  return buildMetadata({
    locale,
    title: `${t.projectPage.indexTitle} — ${settings.siteName}`,
    description: format(t.projectPage.indexLead, { n: projects.length }),
    paths: Object.fromEntries((noIndex ? [locale] : indexable).map((l) => [l, projectsPath(l)])),
    image: ogImageFrom(settings.defaultOgImage),
    noIndex,
    siteName: settings.organizationName,
  })
}

export default async function ProjectsIndexPage({ params }: { params: Params }) {
  const { locale: rawLocale } = await params
  const loaded = await load(rawLocale)
  if (!loaded) notFound()
  const { locale, shown, projects } = loaded
  const t = getDictionary(locale)
  const p = t.projectPage
  const path = projectsPath(locale)
  const pageUrl = absoluteUrl(path)
  const crumbs = [{ label: t.nav.home, href: homePath(locale) }, { label: t.nav.projects }]

  return (
    <SiteShell
      locale={locale}
      alternates={Object.fromEntries(shown.map((l) => [l, projectsPath(l)]))}
      current="projects"
    >
      <JsonLd
        data={graph(
          webPage({
            url: pageUrl,
            name: p.indexTitle,
            description: format(p.indexLead, { n: projects.length }),
            locale,
            type: 'CollectionPage',
            mainEntityId: projects.some((x) => x.href) ? `${pageUrl}#projets` : undefined,
            breadcrumbId: `${pageUrl}#breadcrumb`,
          }),
          breadcrumb(
            [
              { name: t.nav.home, path: homePath(locale) },
              { name: t.nav.projects, path },
            ],
            `${pageUrl}#breadcrumb`,
          ),
          itemList(
            projects.flatMap((project) =>
              project.href ? [{ name: project.name, url: absoluteUrl(project.href) }] : [],
            ),
            `${pageUrl}#projets`,
          ),
        )}
      />

      <section aria-labelledby="projects-title" className="on-brand bg-brand text-on-brand">
        <div className="page-container pt-[clamp(28px,4vw,48px)] pb-[clamp(36px,4vw,56px)]">
          <Breadcrumb items={crumbs} label={t.news.breadcrumb} />
          <h1
            id="projects-title"
            className="mt-[clamp(28px,3.5vw,44px)] text-[clamp(2.5rem,1.6rem+3.4vw,3.875rem)] leading-[1.08] text-white"
          >
            {p.indexTitle}
          </h1>
          <p className="mt-4 max-w-[60ch] text-body-l text-on-brand-muted">
            {format(p.indexLead, { n: projects.length })}
          </p>
        </div>
        <Frieze />
      </section>

      <div className="page-container py-[clamp(40px,5vw,72px)]">
        {projects.length ? (
          <ul className="grid gap-x-6 gap-y-10 min-[561px]:grid-cols-2 min-[1001px]:grid-cols-3">
            {projects.map((project, index) => {
              const family = projectFamilyLabel(project, locale)
              return (
                <li key={project.id} className="flex">
                  <article className="group relative flex w-full flex-col gap-3">
                    <ProjectWindow
                      project={project}
                      index={index}
                      className={
                        project.href
                          ? 'group-hover:-translate-y-1 motion-reduce:group-hover:translate-y-0'
                          : undefined
                      }
                    />
                    {family ? (
                      <span className="text-[0.8125rem] font-semibold text-fg-muted">{family}</span>
                    ) : null}
                    <h2 className="text-card">
                      {project.href ? (
                        <Link
                          href={project.href}
                          className="rounded-sm group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4 after:absolute after:inset-0 after:rounded-lg after:content-['']"
                        >
                          {project.name}
                        </Link>
                      ) : (
                        project.name
                      )}
                    </h2>
                    <p className="text-body-s text-fg-muted">
                      {truncateOnWord(project.definition || project.description, 180)}
                    </p>
                    {project.href ? (
                      <span
                        aria-hidden="true"
                        className="mt-auto pt-1 text-body-s font-semibold text-brand-strong"
                      >
                        {p.discover} <span className="directional-icon inline-block">→</span>
                      </span>
                    ) : (
                      <span className="mt-auto pt-1 text-label text-fg-muted">{p.noPageYet}</span>
                    )}
                  </article>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="max-w-[60ch] text-body-l">
            {p.indexEmpty}{' '}
            <Link
              href={projectsPath('fr')}
              hrefLang="fr"
              className="font-semibold text-brand-strong underline underline-offset-[3px]"
            >
              {p.indexEmptyLink}
              <span className="visually-hidden"> ({localeMeta.fr.nativeName})</span>
            </Link>
          </p>
        )}
      </div>
    </SiteShell>
  )
}
