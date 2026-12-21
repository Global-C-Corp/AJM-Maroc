import 'server-only'

import { unstable_cache } from 'next/cache'
import type { Where } from 'payload'

import { cacheTags } from '@/hooks/revalidate'
import { targetLocales, type Locale } from '@/lib/i18n/config'
import type { Media, Partner, Post, PressMedia, Project, SiteSetting, User } from '@/payload-types'

import { availabilityWhere, isOutdatedTranslation } from './availability'
import { getPayloadClient } from './payload'

/**
 * Version des clés de cache : à incrémenter quand la forme des données ou une migration de
 * données (ex. renommage de slugs en SQL, sans hook ni `revalidateTag`) rend les entrées
 * existantes invalides — le cache de données peut survivre à un déploiement.
 */
const CACHE_VERSION = 'd08-arhe-2'

/**
 * Archive paginée (D11) : la page 1 montre 1 carte mise en avant + 9 cartes (3 × 3), les pages
 * suivantes 9 cartes. Chaque page est une vraie route (`/actualites/page/<n>/`).
 */
export const NEWS_FIRST_PAGE = 10
export const NEWS_PAGE_SIZE = 9

/** Nombre de publications affichées jusqu’à la page `page` incluse. */
export function newsShownCount(page: number): number {
  return NEWS_FIRST_PAGE + NEWS_PAGE_SIZE * (Math.max(1, page) - 1)
}

/** Nombre de pages de l’archive pour `total` publications (au moins 1). */
export function newsPageCount(total: number): number {
  if (total <= NEWS_FIRST_PAGE) return 1
  return 1 + Math.ceil((total - NEWS_FIRST_PAGE) / NEWS_PAGE_SIZE)
}

export {
  availabilityWhere,
  availableLocales,
  indexableLocales,
  isOutdatedTranslation,
} from './availability'

// --- Réglages -----------------------------------------------------------------

export const getSiteSettings = unstable_cache(
  async (locale: Locale): Promise<SiteSetting> => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'site-settings', locale, fallbackLocale: 'fr', depth: 1 })
  },
  ['site-settings', CACHE_VERSION],
  { tags: [cacheTags.siteSettings, cacheTags.media] },
)

// --- Projets ------------------------------------------------------------------

export type ProjectSummary = Pick<
  Project,
  'id' | 'name' | 'slug' | 'shortName' | 'description' | 'icon' | 'order'
> & {
  logo: Media | null
}

export const getProjects = unstable_cache(
  async (locale: Locale): Promise<ProjectSummary[]> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'projects',
      locale,
      fallbackLocale: 'fr',
      where: { active: { equals: true } },
      sort: 'order',
      limit: 50,
      depth: 1,
      overrideAccess: false,
    })
    return docs.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      shortName: p.shortName ?? null,
      description: p.description,
      icon: p.icon,
      order: p.order,
      logo: typeof p.logo === 'object' ? (p.logo ?? null) : null,
    }))
  },
  ['projects', CACHE_VERSION, 'institutional-copy-v1'],
  { tags: [cacheTags.projects, cacheTags.media] },
)

// --- Partenaires / Presse -----------------------------------------------------

export const getPartners = unstable_cache(
  async (locale: Locale): Promise<Partner[]> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'partners',
      locale,
      fallbackLocale: 'fr',
      where: { active: { equals: true } },
      sort: 'order',
      limit: 100,
      depth: 1,
      overrideAccess: false,
    })
    return docs
  },
  ['partners', CACHE_VERSION],
  { tags: [cacheTags.partners, cacheTags.media] },
)

export const getPressMedia = unstable_cache(
  async (locale: Locale): Promise<PressMedia[]> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'press-media',
      locale,
      fallbackLocale: 'fr',
      where: { active: { equals: true } },
      sort: 'order',
      limit: 100,
      depth: 1,
      overrideAccess: false,
    })
    return docs
  },
  ['press-media', CACHE_VERSION],
  { tags: [cacheTags.pressMedia, cacheTags.media] },
)

// --- Publications -------------------------------------------------------------

export type PostCard = Pick<
  Post,
  | 'id'
  | 'title'
  | 'slug'
  | 'excerpt'
  | 'publishedAt'
  | 'location'
  | 'actionType'
  | 'eventStart'
  | 'eventEnd'
> & { project: Pick<Project, 'id' | 'name' | 'slug'> | null; featuredMedia: Media | null }

const cardSelect = {
  title: true,
  slug: true,
  excerpt: true,
  publishedAt: true,
  location: true,
  actionType: true,
  eventStart: true,
  eventEnd: true,
  project: true,
  featuredMedia: true,
} as const

function toCard(post: Post): PostCard {
  const project = typeof post.project === 'object' && post.project ? post.project : null
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    publishedAt: post.publishedAt,
    location: post.location,
    actionType: post.actionType,
    eventStart: post.eventStart,
    eventEnd: post.eventEnd,
    project: project ? { id: project.id, name: project.name, slug: project.slug } : null,
    featuredMedia: typeof post.featuredMedia === 'object' ? (post.featuredMedia ?? null) : null,
  }
}

export const getLatestPosts = unstable_cache(
  async (locale: Locale, limit: number): Promise<PostCard[]> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'posts',
      locale,
      fallbackLocale: 'fr',
      where: availabilityWhere(locale),
      sort: '-publishedAt',
      limit,
      depth: 1,
      select: cardSelect,
      populate: { projects: { name: true, slug: true } },
      overrideAccess: false,
    })
    return (docs as Post[]).map(toCard)
  },
  ['latest-posts', CACHE_VERSION],
  { tags: [cacheTags.posts, cacheTags.projects, cacheTags.media] },
)

export type PostList = {
  docs: PostCard[]
  totalDocs: number
}

/** Les `limit` publications les plus récentes (tous projets ou un projet), disponibles dans la locale. */
export const getPostList = unstable_cache(
  async (locale: Locale, projectId: number | null, limit: number): Promise<PostList> => {
    const payload = await getPayloadClient()
    const where: Where = projectId
      ? { and: [availabilityWhere(locale), { project: { equals: projectId } }] }
      : availabilityWhere(locale)
    const result = await payload.find({
      collection: 'posts',
      locale,
      fallbackLocale: 'fr',
      where,
      sort: '-publishedAt',
      limit,
      depth: 1,
      select: cardSelect,
      populate: { projects: { name: true, slug: true } },
      overrideAccess: false,
    })
    return { docs: (result.docs as Post[]).map(toCard), totalDocs: result.totalDocs }
  },
  ['post-list', CACHE_VERSION],
  { tags: [cacheTags.posts, cacheTags.projects, cacheTags.media] },
)

export type NewsStats = {
  total: number
  /** Nombre de publications disponibles par identifiant de projet. */
  byProject: Record<number, number>
  /** Année de la plus ancienne action relatée (date d’événement, sinon de publication). */
  firstYear: number | null
}

/** Compteurs de l’archive (hero, filtre par projet, cartes projets de la landing). */
export const getNewsStats = unstable_cache(
  async (locale: Locale): Promise<NewsStats> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'posts',
      locale,
      where: availabilityWhere(locale),
      depth: 0,
      limit: 0,
      pagination: false,
      select: { project: true, publishedAt: true, eventStart: true },
      overrideAccess: false,
    })
    const byProject: Record<number, number> = {}
    let firstYear: number | null = null
    for (const doc of docs as Array<Pick<Post, 'project' | 'publishedAt' | 'eventStart'>>) {
      const projectId = typeof doc.project === 'object' ? doc.project?.id : doc.project
      if (typeof projectId === 'number') byProject[projectId] = (byProject[projectId] ?? 0) + 1
      const date = doc.eventStart || doc.publishedAt
      const year = date ? new Date(date).getUTCFullYear() : NaN
      if (Number.isFinite(year) && (firstYear === null || year < firstYear)) firstYear = year
    }
    return { total: docs.length, byProject, firstYear }
  },
  ['news-stats', CACHE_VERSION],
  { tags: [cacheTags.posts, cacheTags.projects] },
)

export const countPosts = unstable_cache(
  async (locale: Locale): Promise<number> => {
    const payload = await getPayloadClient()
    const { totalDocs } = await payload.count({
      collection: 'posts',
      locale,
      where: availabilityWhere(locale),
      overrideAccess: false,
    })
    return totalDocs
  },
  ['post-count', CACHE_VERSION],
  { tags: [cacheTags.posts] },
)

export const getPostBySlug = unstable_cache(
  async (locale: Locale, slug: string): Promise<Post | null> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'posts',
      locale,
      fallbackLocale: 'fr',
      where: { and: [availabilityWhere(locale), { slug: { equals: slug } }] },
      limit: 1,
      depth: 2,
      overrideAccess: false,
    })
    return docs[0] ?? null
  },
  ['post-by-slug', CACHE_VERSION],
  { tags: [cacheTags.posts, cacheTags.projects, cacheTags.partners, cacheTags.media] },
)

/** Publications indexables d’une locale (llms.txt) : disponibles et sans « noIndex ». */
export const getIndexablePosts = unstable_cache(
  async (locale: Locale, limit: number): Promise<PostCard[]> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'posts',
      locale,
      fallbackLocale: 'fr',
      where: { and: [availabilityWhere(locale), { 'seo.noIndex': { not_equals: true } }] },
      sort: '-publishedAt',
      limit,
      depth: 1,
      select: { ...cardSelect, status: true, translations: true, translationSourceUpdatedAt: true },
      populate: { projects: { name: true, slug: true } },
      overrideAccess: false,
    })
    // Traduction relue avant la dernière modification du français : servie mais `noindex` (D4).
    return (docs as Post[]).filter((post) => !isOutdatedTranslation(post, locale)).map(toCard)
  },
  ['indexable-posts', CACHE_VERSION],
  { tags: [cacheTags.posts, cacheTags.projects] },
)

export type PostRef = Pick<
  Post,
  | 'slug'
  | 'updatedAt'
  | 'translations'
  | 'status'
  | 'seo'
  | 'publishedAt'
  | 'translationSourceUpdatedAt'
>

/** Toutes les publications publiées (sitemap). */
export const getAllPostRefs = unstable_cache(
  async (): Promise<Array<PostRef>> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'posts',
      where: { status: { equals: 'published' } },
      sort: '-publishedAt',
      limit: 5000,
      depth: 0,
      select: {
        slug: true,
        updatedAt: true,
        translations: true,
        status: true,
        seo: true,
        publishedAt: true,
        translationSourceUpdatedAt: true,
      },
      overrideAccess: false,
      pagination: false,
    })
    return docs as PostRef[]
  },
  ['all-post-refs', CACHE_VERSION],
  { tags: [cacheTags.posts] },
)

export type RelatedReason = 'project' | 'picked' | 'recent'
export type RelatedPost = PostCard & { reason: RelatedReason }

/**
 * Publications liées. Priorité (04_UI_WIREFRAMES.md) : même projet → relations explicites → repli éditorial
 * (plus récentes). Chaque carte indique pourquoi elle est proposée.
 */
export const getRelatedPosts = unstable_cache(
  async (
    locale: Locale,
    postId: number,
    projectId: number | null,
    explicitIds: number[],
    limit: number,
  ): Promise<RelatedPost[]> => {
    const payload = await getPayloadClient()
    const picked = new Map<number, RelatedPost>()
    const fetch = async (extra: Where | null, max: number, reason: RelatedReason) => {
      if (max <= 0) return
      const conditions: Where[] = [
        availabilityWhere(locale),
        { id: { not_in: [postId, ...picked.keys()] } },
      ]
      if (extra) conditions.push(extra)
      const { docs } = await payload.find({
        collection: 'posts',
        locale,
        fallbackLocale: 'fr',
        where: { and: conditions },
        sort: '-publishedAt',
        limit: max,
        depth: 1,
        select: cardSelect,
        populate: { projects: { name: true, slug: true } },
        overrideAccess: false,
      })
      for (const doc of docs as Post[]) picked.set(doc.id, { ...toCard(doc), reason })
    }
    if (projectId) await fetch({ project: { equals: projectId } }, limit, 'project')
    if (explicitIds.length) await fetch({ id: { in: explicitIds } }, limit - picked.size, 'picked')
    await fetch(null, limit - picked.size, 'recent')
    return [...picked.values()].slice(0, limit)
  },
  ['related-posts', CACHE_VERSION],
  { tags: [cacheTags.posts, cacheTags.projects, cacheTags.media] },
)

export type AuthorProfile = { name: string; jobTitle: User['jobTitle'] }

/**
 * Profil public d’un auteur nommé (D6) : nom et fonction seulement. Les comptes ne sont pas
 * lisibles publiquement ; cette lecture serveur ne sélectionne que ces deux champs (jamais
 * l’e-mail ni les données d’authentification).
 */
export const getAuthorProfile = unstable_cache(
  async (locale: Locale, id: number): Promise<AuthorProfile | null> => {
    const payload = await getPayloadClient()
    const user = await payload
      .findByID({
        collection: 'users',
        id,
        // Fonction localisée : langue de la page, repli français.
        locale,
        fallbackLocale: 'fr',
        depth: 0,
        select: { name: true, jobTitle: true },
        overrideAccess: true,
        disableErrors: true,
      })
      .catch(() => null)
    if (!user?.name?.trim()) return null
    return { name: user.name.trim(), jobTitle: user.jobTitle?.trim() || null }
  },
  ['author-profile', CACHE_VERSION],
  { tags: [cacheTags.users] },
)

export type ProjectIndexRef = {
  id: number
  slug: string
  updatedAt: string
  /** Statut d’indexation par langue (`locale: 'all'`). */
  indexStatus: Partial<Record<Locale, Project['indexStatus']>> | null
  /** Langues cibles relues par AJM (`review.reviewedAt`). */
  reviewed: Locale[]
  /** Langues cibles traduites (automatiquement ou à la main), relues ou non. */
  translated: Locale[]
}

/** Projets publiés (D18 : `active`) : statut d’indexation et relecture par langue. */
export const getProjectIndexRefs = unstable_cache(
  async (): Promise<ProjectIndexRef[]> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'projects',
      locale: 'all',
      where: { active: { equals: true } },
      sort: 'order',
      limit: 200,
      depth: 0,
      select: { slug: true, updatedAt: true, indexStatus: true, review: true, translations: true },
      // `review` et `translations` ne sont pas lisibles par l’API publique : lecture serveur,
      // limitée aux projets actifs (filtre ci-dessus) et aux champs sélectionnés.
      overrideAccess: true,
    })
    return docs.map((doc) => {
      const status = doc.indexStatus as unknown
      const review = (doc.review ?? {}) as unknown as Partial<
        Record<Locale, { reviewedAt?: string | null } | null>
      >
      const translations = (doc.translations ?? {}) as Partial<
        Record<Locale, { status?: string | null } | null>
      >
      return {
        id: doc.id,
        slug: doc.slug,
        updatedAt: doc.updatedAt,
        indexStatus:
          status && typeof status === 'object' ? (status as ProjectIndexRef['indexStatus']) : null,
        reviewed: targetLocales.filter((l) => Boolean(review[l]?.reviewedAt)),
        translated: targetLocales.filter((l) => {
          const value = translations[l]?.status
          return Boolean(value) && value !== 'error'
        }),
      }
    })
  },
  ['project-index-refs', CACHE_VERSION],
  { tags: [cacheTags.projects] },
)

/** Page projet : document complet dans la langue (repli français), étapes et médias peuplés. */
export const getProjectBySlug = unstable_cache(
  async (locale: Locale, slug: string): Promise<Project | null> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'projects',
      locale,
      fallbackLocale: 'fr',
      where: { and: [{ active: { equals: true } }, { slug: { equals: slug } }] },
      limit: 1,
      depth: 2,
      populate: {
        posts: { title: true, slug: true, status: true, translations: true, publishedAt: true },
        projects: { name: true, slug: true, icon: true, logo: true },
      },
      overrideAccess: false,
    })
    return docs[0] ?? null
  },
  ['project-by-slug', CACHE_VERSION],
  { tags: [cacheTags.projects, cacheTags.posts, cacheTags.media] },
)

/**
 * Pièces jointes du projet d’un article (carte « Document joint » et liste de l’article) : le
 * projet doit être actif. Profondeur 2 : média, vignette et article lié peuplés.
 */
export const getProjectAttachments = unstable_cache(
  async (
    locale: Locale,
    id: number,
  ): Promise<Pick<Project, 'id' | 'slug' | 'attachments'> | null> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'projects',
      locale,
      fallbackLocale: 'fr',
      where: { and: [{ active: { equals: true } }, { id: { equals: id } }] },
      limit: 1,
      depth: 2,
      select: { slug: true, attachments: true },
      populate: {
        posts: { title: true, slug: true, status: true, translations: true, publishedAt: true },
      },
      overrideAccess: false,
    })
    const project = docs[0]
    return project ? { id: project.id, slug: project.slug, attachments: project.attachments } : null
  },
  ['project-attachments', CACHE_VERSION],
  { tags: [cacheTags.projects, cacheTags.posts, cacheTags.media, cacheTags.documents] },
)

/**
 * Lignes `attachments` sans titre ou description dans `locale` (lecture sans repli) : le texte
 * affiché vient alors du français et porte `lang="fr"`.
 */
export const getUntranslatedAttachmentRows = unstable_cache(
  async (
    collection: 'projects' | 'posts',
    id: number,
    locale: Locale,
  ): Promise<{ titles: string[]; descriptions: string[] }> => {
    const empty = { titles: [], descriptions: [] }
    if (locale === 'fr') return empty
    const payload = await getPayloadClient()
    const doc = await payload
      .findByID({
        collection,
        id,
        locale,
        fallbackLocale: false,
        depth: 0,
        select: { attachments: true },
        overrideAccess: false,
      })
      .catch(() => null)
    const rows = (doc?.attachments ?? []) as Array<{
      id?: string | null
      title?: string | null
      description?: string | null
    }>
    return {
      titles: rows.filter((r) => r.id && !r.title?.trim()).map((r) => r.id as string),
      descriptions: rows.filter((r) => r.id && !r.description?.trim()).map((r) => r.id as string),
    }
  },
  ['untranslated-attachments', CACHE_VERSION],
  { tags: [cacheTags.projects, cacheTags.posts, cacheTags.documents] },
)

export type PartnerName = { id: number; name: string; url: string | null }

/**
 * Noms des partenaires d’un projet. Les partenaires inactifs (sans logo ni URL validés) ne sont
 * pas lisibles publiquement : lecture serveur limitée au nom (et à l’URL des seuls actifs).
 */
export const getPartnerNames = unstable_cache(
  async (locale: Locale, ids: number[]): Promise<PartnerName[]> => {
    if (ids.length === 0) return []
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'partners',
      locale,
      fallbackLocale: 'fr',
      where: { id: { in: ids } },
      limit: ids.length,
      depth: 0,
      select: { name: true, url: true, active: true },
      overrideAccess: true,
    })
    return docs.map((p) => ({
      id: p.id,
      name: p.name,
      url: p.active && p.url ? p.url : null,
    }))
  },
  ['partner-names', CACHE_VERSION],
  { tags: [cacheTags.partners] },
)

/** Retombées presse liées à un projet (récentes d’abord, non datées à la fin). */
export const getProjectPress = unstable_cache(
  async (locale: Locale, projectId: number): Promise<PressMedia[]> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'press-media',
      locale,
      fallbackLocale: 'fr',
      where: { and: [{ active: { equals: true } }, { projects: { contains: projectId } }] },
      sort: '-publicationDate',
      limit: 50,
      depth: 0,
      overrideAccess: false,
    })
    return docs
  },
  ['project-press', CACHE_VERSION],
  { tags: [cacheTags.pressMedia, cacheTags.projects] },
)

export type ProjectListItem = ProjectSummary &
  Pick<Project, 'definition' | 'familyLabel' | 'schemaType'> & { active: boolean }

/**
 * Index `/projets/` : les projets, publiés ou non (§5.2 : « projet non publié = sans lien »).
 * Les projets non publiés ne sont pas lisibles publiquement : lecture serveur limitée aux champs
 * de la carte (nom, famille, définition, visuel).
 */
export const getProjectList = unstable_cache(
  async (locale: Locale): Promise<ProjectListItem[]> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'projects',
      locale,
      fallbackLocale: 'fr',
      sort: 'order',
      limit: 50,
      depth: 1,
      select: {
        name: true,
        slug: true,
        shortName: true,
        description: true,
        icon: true,
        order: true,
        logo: true,
        definition: true,
        familyLabel: true,
        schemaType: true,
        active: true,
      },
      overrideAccess: true,
    })
    return docs.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      shortName: p.shortName ?? null,
      description: p.description,
      icon: p.icon,
      order: p.order,
      logo: typeof p.logo === 'object' ? (p.logo ?? null) : null,
      definition: p.definition ?? null,
      familyLabel: p.familyLabel ?? null,
      schemaType: p.schemaType,
      active: p.active !== false,
    }))
  },
  ['project-list', CACHE_VERSION],
  { tags: [cacheTags.projects, cacheTags.media] },
)

export type IndexableProject = Pick<
  Project,
  'id' | 'slug' | 'name' | 'definition' | 'familyLabel' | 'schemaType'
>

/** Projets indexables dans une langue (llms.txt) : publiés et `indexStatus = index`. */
export const getIndexableProjects = unstable_cache(
  async (locale: Locale): Promise<IndexableProject[]> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'projects',
      locale,
      where: {
        and: [
          { active: { equals: true } },
          { indexStatus: { equals: 'index' } },
          // Hors français : traduction relue seulement (garde-fou, D4 / §10).
          ...(locale === 'fr' ? [] : [{ 'review.reviewedAt': { exists: true } }]),
        ],
      },
      sort: 'order',
      limit: 200,
      depth: 0,
      select: { slug: true, name: true, definition: true, familyLabel: true, schemaType: true },
      // Filtre sur `review` (non lisible publiquement) : lecture serveur, projets actifs.
      overrideAccess: true,
    })
    return docs.map((doc) => ({
      id: doc.id,
      slug: doc.slug,
      name: doc.name,
      definition: doc.definition,
      familyLabel: doc.familyLabel,
      schemaType: doc.schemaType,
    }))
  },
  ['indexable-projects', CACHE_VERSION],
  { tags: [cacheTags.projects] },
)
