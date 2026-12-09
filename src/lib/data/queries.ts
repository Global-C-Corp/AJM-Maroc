import 'server-only'

import { unstable_cache } from 'next/cache'
import type { Where } from 'payload'

import { cacheTags } from '@/hooks/revalidate'
import type { Locale } from '@/lib/i18n/config'
import type { Media, Partner, Post, PressMedia, Project, SiteSetting } from '@/payload-types'

import { availabilityWhere } from './availability'
import { getPayloadClient } from './payload'

/** 1 carte mise en avant (pleine largeur) + 9 cartes (3 × 3 sur desktop). */
export const NEWS_PAGE_SIZE = 10

export { availabilityWhere, availableLocales } from './availability'

// --- Réglages -----------------------------------------------------------------

export const getSiteSettings = unstable_cache(
  async (locale: Locale): Promise<SiteSetting> => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'site-settings', locale, fallbackLocale: 'fr', depth: 1 })
  },
  ['site-settings'],
  { tags: [cacheTags.siteSettings, cacheTags.media] },
)

// --- Projets ------------------------------------------------------------------

export type ProjectSummary = Pick<
  Project,
  'id' | 'name' | 'slug' | 'description' | 'icon' | 'order'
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
      description: p.description,
      icon: p.icon,
      order: p.order,
      logo: typeof p.logo === 'object' ? (p.logo ?? null) : null,
    }))
  },
  ['projects'],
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
  ['partners'],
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
  ['press-media'],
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
  ['latest-posts'],
  { tags: [cacheTags.posts, cacheTags.projects, cacheTags.media] },
)

export type PostList = {
  docs: PostCard[]
  page: number
  totalPages: number
  totalDocs: number
}

export const getPostList = unstable_cache(
  async (locale: Locale, projectId: number | null, page: number): Promise<PostList> => {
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
      limit: NEWS_PAGE_SIZE,
      page,
      depth: 1,
      select: cardSelect,
      populate: { projects: { name: true, slug: true } },
      overrideAccess: false,
    })
    return {
      docs: (result.docs as Post[]).map(toCard),
      page: result.page ?? page,
      totalPages: result.totalPages,
      totalDocs: result.totalDocs,
    }
  },
  ['post-list'],
  { tags: [cacheTags.posts, cacheTags.projects, cacheTags.media] },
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
  ['post-count'],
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
  ['post-by-slug'],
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
      select: cardSelect,
      populate: { projects: { name: true, slug: true } },
      overrideAccess: false,
    })
    return (docs as Post[]).map(toCard)
  },
  ['indexable-posts'],
  { tags: [cacheTags.posts, cacheTags.projects] },
)

/** Toutes les publications publiées (sitemap). */
export const getAllPostRefs = unstable_cache(
  async (): Promise<
    Array<Pick<Post, 'slug' | 'updatedAt' | 'translations' | 'status' | 'seo' | 'publishedAt'>>
  > => {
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
      },
      overrideAccess: false,
      pagination: false,
    })
    return docs as Array<
      Pick<Post, 'slug' | 'updatedAt' | 'translations' | 'status' | 'seo' | 'publishedAt'>
    >
  },
  ['all-post-refs'],
  { tags: [cacheTags.posts] },
)

/**
 * Publications liées. Priorité (04_UI_WIREFRAMES.md) : même projet → relations explicites → repli éditorial
 * (plus récentes).
 */
export const getRelatedPosts = unstable_cache(
  async (
    locale: Locale,
    postId: number,
    projectId: number | null,
    explicitIds: number[],
    limit: number,
  ): Promise<PostCard[]> => {
    const payload = await getPayloadClient()
    const picked = new Map<number, PostCard>()
    const fetch = async (extra: Where | null, max: number) => {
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
      for (const doc of docs as Post[]) picked.set(doc.id, toCard(doc))
    }
    if (projectId) await fetch({ project: { equals: projectId } }, limit)
    if (explicitIds.length) await fetch({ id: { in: explicitIds } }, limit - picked.size)
    await fetch(null, limit - picked.size)
    return [...picked.values()].slice(0, limit)
  },
  ['related-posts'],
  { tags: [cacheTags.posts, cacheTags.projects, cacheTags.media] },
)
