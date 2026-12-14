import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { RichContent } from '@/components/article/RichContent'
import { ProjectDocumentsSection } from '@/components/documents/DocumentsSection'
import { SiteShell } from '@/components/layout/SiteShell'
import { KeyFigures } from '@/components/project/KeyFigures'
import { MilestonesTimeline } from '@/components/project/MilestonesTimeline'
import { PressAndPartners } from '@/components/project/PressAndPartners'
import { NextEditionBox, ProjectFactSheet } from '@/components/project/ProjectFactSheet'
import { ProjectHero } from '@/components/project/ProjectHero'
import { type NearbyProject, ProjectPosts } from '@/components/project/ProjectPosts'
import { ProjectCta, UpdatedLine } from '@/components/project/ProjectCta'
import { SourcesList } from '@/components/project/SourcesList'
import { JsonLd } from '@/components/seo/JsonLd'
import { LanguageAvailability } from '@/components/ui/LanguageAvailability'
import { absoluteUrl } from '@/lib/data/media'
import {
  getAuthorProfile,
  getPartnerNames,
  getPostList,
  getProjectBySlug,
  getProjectIndexRefs,
  getProjectPress,
  getSiteSettings,
  getUntranslatedAttachmentRows,
  type ProjectIndexRef,
} from '@/lib/data/queries'
import { getProjectDocuments } from '@/lib/documents/data'
import { getDictionary, isLocale, type Locale } from '@/lib/i18n'
import { publicLocales } from '@/lib/i18n/public'
import { homePath, postPath, projectPath, projectsPath } from '@/lib/i18n/routes'
import { PROJECT_PAGES_LIVE } from '@/lib/projects/pages'
import { projectLocaleState, relationId } from '@/lib/projects/view'
import { projectId } from '@/lib/seo/ids'
import {
  breadcrumb,
  documentNodes,
  graph,
  itemList,
  projectEntity,
  webPage,
} from '@/lib/seo/jsonld'
import { buildMetadata, ogImageFrom } from '@/lib/seo/metadata'
import {
  projectIndexableLocales,
  projectMetaDescription,
  projectMetaTitle,
} from '@/lib/seo/project'
import type { Project } from '@/payload-types'

type Params = Promise<{ locale: string; slug: string }>

/** Rendu à la demande puis mis en cache (ISR, invalidation par tags Payload). */
export function generateStaticParams() {
  return []
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Projet servi dans la langue demandée : actif, publié (drapeau), et la langue est le français ou
 * une traduction relue dans une langue publique (D4/D5). Sinon : 404.
 */
async function load(rawLocale: string, slug: string) {
  if (!PROJECT_PAGES_LIVE || !isLocale(rawLocale) || !SLUG.test(slug) || slug.length > 200)
    return null
  const locale: Locale = rawLocale
  const refs = await getProjectIndexRefs()
  const ref = refs.find((r) => r.slug === slug)
  if (!ref) return null
  const state = projectLocaleState(ref, publicLocales())
  if (!state.available.includes(locale)) return null
  const project = await getProjectBySlug(locale, slug)
  if (!project) return null
  return { locale, project, ref, refs, state }
}

function indexable(ref: ProjectIndexRef) {
  return projectIndexableLocales(ref.indexStatus, { reviewed: ref.reviewed })
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params
  const loaded = await load(locale, slug)
  if (!loaded) return {}
  const { project, ref } = loaded
  const settings = await getSiteSettings(loaded.locale)
  // Robots depuis la grille de complétude (`indexStatus`, D-06) ; hreflang seulement vers les
  // langues indexables, jamais vers une page `noindex`.
  const indexableLocales = indexable(ref)
  const noIndex = !indexableLocales.includes(loaded.locale)
  const paths = Object.fromEntries(
    (noIndex ? [loaded.locale] : indexableLocales).map((l) => [l, projectPath(l, project.slug)]),
  )
  const title = projectMetaTitle(project, loaded.locale)
  const description = projectMetaDescription(project)
  return buildMetadata({
    locale: loaded.locale,
    title,
    description,
    paths,
    image: ogImageFrom(project.seo?.ogImage, project.logo, project.image, settings.defaultOgImage),
    noIndex,
    siteName: settings.organizationName,
  })
}

/** Projets voisins publiés dans la langue de la page (sinon le lien mènerait à une 404). */
function nearbyProjects(
  project: Project,
  refs: ProjectIndexRef[],
  locale: Locale,
): NearbyProject[] {
  const shown = publicLocales()
  return (project.relatedProjects ?? []).flatMap((related) => {
    if (typeof related !== 'object' || !related) return []
    const ref = refs.find((r) => r.slug === related.slug)
    if (!ref || !projectLocaleState(ref, shown).available.includes(locale)) return []
    return [
      {
        id: related.id,
        name: related.name,
        icon: related.icon,
        href: projectPath(locale, related.slug),
      },
    ]
  })
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { locale: rawLocale, slug } = await params
  const loaded = await load(rawLocale, slug)
  if (!loaded) notFound()
  const { locale, project, refs, state } = loaded
  const t = getDictionary(locale)
  const p = t.projectPage

  const partnerIds = (project.partners ?? [])
    .map((row) => relationId(row.partner))
    .filter((id): id is number => id !== null)
  const responsibleId = relationId(project.responsible)
  const hasAttachments = (project.attachments?.length ?? 0) > 0
  const [posts, press, partnerNames, responsible, untranslated] = await Promise.all([
    getPostList(locale, project.id, 200),
    getProjectPress(locale, project.id),
    getPartnerNames(locale, partnerIds),
    responsibleId !== null ? getAuthorProfile(locale, responsibleId) : Promise.resolve(null),
    hasAttachments && locale !== 'fr'
      ? getUntranslatedAttachmentRows('projects', project.id, locale)
      : Promise.resolve(null),
  ])
  const documents = getProjectDocuments(
    project,
    locale,
    untranslated
      ? {
          titles: new Set(untranslated.titles),
          descriptions: new Set(untranslated.descriptions),
        }
      : undefined,
  )

  // Documents PDF indexables : `subjectOf` de l’entité projet + nœuds `DigitalDocument`.
  const structuredDocs = documentNodes(documents, project)
  const path = projectPath(locale, project.slug)
  const pageUrl = absoluteUrl(path)
  const alternates = Object.fromEntries(
    state.available.map((l) => [l, projectPath(l, project.slug)]),
  ) as Partial<Record<Locale, string>>
  const now = new Date()
  // Éditions publiées : étapes déjà commencées d’une série d’événements.
  const editions =
    project.schemaType === 'EventSeries'
      ? (project.milestones ?? []).filter((m) => new Date(m.date).getTime() <= now.getTime())
          .length || null
      : null
  const description = projectMetaDescription(project)

  const crumbs = [
    { label: t.nav.home, href: homePath(locale) },
    { label: t.nav.projects, href: projectsPath(locale) },
    { label: project.name },
  ]

  // Fiche, prochaine édition et langues : colonne latérale sur grand écran, dans le flux sous
  // 980 px. Sans texte ni sources, pas de colonne principale vide : les encadrés en grille.
  const boxes = (idSuffix: string) => (
    <>
      <ProjectFactSheet
        project={project}
        locale={locale}
        idSuffix={idSuffix}
        documentCount={documents.length}
      />
      <NextEditionBox project={project} locale={locale} idSuffix={idSuffix} />
      <LanguageAvailability
        locale={locale}
        shownLocales={publicLocales()}
        available={state.available}
        inReview={state.inReview}
        hrefFor={(code) => projectPath(code, project.slug)}
        idSuffix={idSuffix}
      />
    </>
  )
  const hasMain = Boolean(project.body) || (project.sources?.length ?? 0) > 0

  return (
    <SiteShell locale={locale} alternates={alternates} current="projects">
      <JsonLd
        data={graph(
          webPage({
            url: pageUrl,
            name: project.name,
            description,
            locale,
            mainEntityId: projectId(project.slug),
            breadcrumbId: `${pageUrl}#breadcrumb`,
            dateModified: project.updatedAt,
          }),
          projectEntity({ project, locale, url: pageUrl, subjectOf: structuredDocs.ids }),
          structuredDocs.nodes,
          breadcrumb(
            [
              { name: t.nav.home, path: homePath(locale) },
              { name: t.nav.projects, path: projectsPath(locale) },
              { name: project.name, path },
            ],
            `${pageUrl}#breadcrumb`,
          ),
          itemList(
            posts.docs.map((post) => ({
              name: post.title,
              url: absoluteUrl(postPath(locale, post.slug)),
            })),
            `${pageUrl}#articles`,
          ),
        )}
      />

      <article aria-labelledby="project-title">
        <ProjectHero
          project={project}
          crumbs={crumbs}
          editions={editions}
          documentCount={documents.length}
          locale={locale}
        />

        {hasMain ? (
          <div className="page-container grid gap-x-[clamp(32px,5vw,80px)] pt-[clamp(36px,4vw,56px)] pb-[clamp(52px,6vw,88px)] min-[981px]:grid-cols-[minmax(0,1fr)_320px]">
            <div className="max-w-[68ch] min-w-0">
              {/* Sous 980 px, les encadrés suivent la définition (colonne latérale masquée). */}
              <div className="mb-8 grid gap-4 min-[981px]:hidden">{boxes('flow')}</div>
              {project.body ? (
                <RichContent
                  data={project.body as unknown as SerializedEditorState}
                  locale={locale}
                />
              ) : null}
              <SourcesList project={project} locale={locale} />
            </div>
            <aside aria-label={p.asideLabel} className="hidden min-[981px]:block">
              <div className="sticky top-6 grid gap-4">{boxes('aside')}</div>
            </aside>
          </div>
        ) : (
          <aside
            aria-label={p.asideLabel}
            className="page-container grid items-start gap-4 pt-[clamp(36px,4vw,56px)] pb-[clamp(52px,6vw,88px)] min-[641px]:grid-cols-2 min-[981px]:grid-cols-3"
          >
            {boxes('aside')}
          </aside>
        )}

        <ProjectDocumentsSection docs={documents} locale={locale} />
        <MilestonesTimeline
          project={project}
          locale={locale}
          now={now}
          documents={documents}
          plain={documents.length > 0}
        />
        <KeyFigures project={project} locale={locale} />
      </article>

      <ProjectPosts
        posts={posts.docs}
        total={posts.totalDocs}
        nearby={nearbyProjects(project, refs, locale)}
        locale={locale}
      />
      <PressAndPartners
        press={press}
        partners={project.partners ?? []}
        partnerNames={partnerNames}
        locale={locale}
      />
      <ProjectCta project={project} locale={locale} />
      <UpdatedLine
        updatedAt={project.updatedAt}
        responsible={responsible?.name ?? null}
        locale={locale}
      />
    </SiteShell>
  )
}
