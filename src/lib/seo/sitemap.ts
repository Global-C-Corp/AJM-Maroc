import type { MetadataRoute } from 'next'

import { indexableLocales } from '@/lib/data/availability'
import { absoluteUrl } from '@/lib/data/media'
import type { PostRef, ProjectIndexRef } from '@/lib/data/queries'
import { localeMeta, type Locale } from '@/lib/i18n/config'
import { homePath, newsPath, postPath, projectPath, projectsPath } from '@/lib/i18n/routes'

import { projectIndexableLocales } from './project'

/**
 * Entrées du sitemap (D-06 §6.3). Fonction pure, testée.
 *
 * Inclus : accueils, archives, `/projets/` (si au moins un projet indexable dans la langue),
 * pages projet indexables, articles publiés sans `noIndex` dans leurs langues relues et à jour.
 * Exclus : filtres `?projet=`, pagination, toute page `noindex`. `lastmod` = vrai `updatedAt`.
 */
export type SitemapInput = {
  /** Langues publiques (D5). */
  locales: Locale[]
  /** Langues où l’archive des actualités existe. */
  archives: Locale[]
  posts: PostRef[]
  projects: ProjectIndexRef[]
  projectPagesLive: boolean
}

type Entry = MetadataRoute.Sitemap[number]

/** Hreflang réciproques, seulement s’il existe plusieurs versions ; `x-default` → FR. */
export function sitemapLanguages(paths: Partial<Record<Locale, string>>) {
  const entries = Object.entries(paths) as Array<[Locale, string]>
  if (entries.length < 2) return undefined
  const languages: Record<string, string> = Object.fromEntries(
    entries.map(([l, p]) => [localeMeta[l].hreflang, absoluteUrl(p)]),
  )
  if (paths.fr) languages['x-default'] = absoluteUrl(paths.fr)
  return languages
}

const maxDate = (values: Array<string | null | undefined>) => {
  const times = values.map((v) => (v ? new Date(v).getTime() : NaN)).filter(Number.isFinite)
  return times.length ? new Date(Math.max(...times)) : undefined
}

export function buildSitemap(input: SitemapInput): MetadataRoute.Sitemap {
  const { locales, archives, posts } = input
  const latestPost = maxDate(posts.map((p) => p.updatedAt))
  const entries: Entry[] = []

  const homes = Object.fromEntries(locales.map((l) => [l, homePath(l)]))
  for (const l of locales) {
    entries.push({
      url: absoluteUrl(homePath(l)),
      lastModified: latestPost,
      changeFrequency: 'weekly',
      priority: l === 'fr' ? 1 : 0.8,
      alternates: { languages: sitemapLanguages(homes) },
    })
  }

  const archivePaths = Object.fromEntries(archives.map((l) => [l, newsPath(l)]))
  for (const l of archives) {
    entries.push({
      url: absoluteUrl(newsPath(l)),
      lastModified: latestPost,
      changeFrequency: 'daily',
      priority: 0.8,
      alternates: { languages: sitemapLanguages(archivePaths) },
    })
  }

  if (input.projectPagesLive) {
    const projects = input.projects
      .map((p) => ({
        ...p,
        indexable: projectIndexableLocales(p.indexStatus, { reviewed: p.reviewed }),
      }))
      .filter((p) => p.indexable.length > 0)

    const indexLocales = locales.filter((l) => projects.some((p) => p.indexable.includes(l)))
    const indexPaths = Object.fromEntries(indexLocales.map((l) => [l, projectsPath(l)]))
    for (const l of indexLocales) {
      entries.push({
        url: absoluteUrl(projectsPath(l)),
        lastModified: maxDate(
          projects.filter((p) => p.indexable.includes(l)).map((p) => p.updatedAt),
        ),
        changeFrequency: 'monthly',
        priority: 0.8,
        alternates: { languages: sitemapLanguages(indexPaths) },
      })
    }

    for (const project of projects) {
      const paths = Object.fromEntries(
        project.indexable.map((l) => [l, projectPath(l, project.slug)]),
      )
      for (const l of project.indexable) {
        entries.push({
          url: absoluteUrl(projectPath(l, project.slug)),
          lastModified: new Date(project.updatedAt),
          changeFrequency: 'monthly',
          priority: 0.7,
          alternates: { languages: sitemapLanguages(paths) },
        })
      }
    }
  }

  // Articles : langues indexables seulement (relues, à jour, sans « noIndex » — D4/D5).
  for (const post of posts) {
    const indexable = indexableLocales(post)
    const paths = Object.fromEntries(indexable.map((l) => [l, postPath(l, post.slug)]))
    for (const l of indexable) {
      entries.push({
        url: absoluteUrl(postPath(l, post.slug)),
        lastModified: new Date(post.updatedAt),
        changeFrequency: 'monthly',
        priority: 0.6,
        alternates: { languages: sitemapLanguages(paths) },
      })
    }
  }
  return entries
}
