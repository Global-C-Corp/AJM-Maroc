import type { Payload } from 'payload'

import { absoluteUrl } from '@/lib/data/media'
import { postPath, projectPath } from '@/lib/i18n/routes'
import { isPdfMime, type SearchVisibility } from '@/lib/documents/options'
import { PROJECT_PAGES_LIVE } from '@/lib/projects/pages'
import type { Media, Post, Project } from '@/payload-types'

/** Données nécessaires pour servir un PDF public (sérialisables : mises en cache). */
export type PublicDocument = {
  id: number
  publicFilename: string
  filename: string
  filesize: number | null
  updatedAt: string
  searchVisibility: SearchVisibility
  /** URL absolue de la page canonique (`canonical-to-page` + page publiée), sinon `null`. */
  canonicalUrl: string | null
}

export type DocumentLookup =
  { status: 'ok'; doc: PublicDocument } | { status: 'moved'; to: string } | { status: 'missing' }

const MEDIA_SELECT = {
  publicFilename: true,
  filename: true,
  mimeType: true,
  filesize: true,
  updatedAt: true,
  searchVisibility: true,
  canonicalPage: true,
} as const

/** Vrai si au moins une page publiée (projet actif ou article publié) joint ce média. */
export async function isAttachedToPublishedPage(payload: Payload, mediaId: number) {
  const file = { 'attachments.file': { equals: mediaId } }
  const [projects, posts] = await Promise.all([
    payload.count({
      collection: 'projects',
      where: { and: [file, { active: { equals: true } }] },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'posts',
      where: { and: [file, { status: { equals: 'published' } }] },
      overrideAccess: true,
    }),
  ])
  return projects.totalDocs + posts.totalDocs > 0
}

/** URL de la page canonique (version française, référence du contenu), si elle est publiée. */
async function canonicalUrl(payload: Payload, media: Pick<Media, 'canonicalPage'>) {
  const page = media.canonicalPage
  if (!page) return null
  const id = typeof page.value === 'object' ? page.value.id : page.value
  if (page.relationTo === 'projects') {
    const project = (await payload.findByID({
      collection: 'projects',
      id,
      depth: 0,
      locale: 'fr',
      select: { slug: true, active: true },
      overrideAccess: true,
      disableErrors: true,
    })) as Pick<Project, 'slug' | 'active'> | null
    // Page projet servie seulement si les pages projet sont en ligne et le projet actif :
    // jamais d’en-tête canonique vers une 404.
    return PROJECT_PAGES_LIVE && project?.slug && project.active === true
      ? absoluteUrl(projectPath('fr', project.slug))
      : null
  }
  const post = (await payload.findByID({
    collection: 'posts',
    id,
    depth: 0,
    locale: 'fr',
    select: { slug: true, status: true },
    overrideAccess: true,
    disableErrors: true,
  })) as Pick<Post, 'slug' | 'status'> | null
  return post?.slug && post.status === 'published' ? absoluteUrl(postPath('fr', post.slug)) : null
}

/**
 * Résout un nom public `/documents/<nom>` : PDF joint à une page publiée, ancien nom (301)
 * ou introuvable. Le nom doit déjà avoir été validé contre le motif public.
 */
export async function findPublicDocument(payload: Payload, name: string): Promise<DocumentLookup> {
  const common = { collection: 'media', depth: 0, limit: 1, overrideAccess: true } as const
  const { docs } = await payload.find({
    ...common,
    where: { publicFilename: { equals: name } },
    select: MEDIA_SELECT,
  })
  const media = docs[0]

  if (!media) {
    const previous = await payload.find({
      ...common,
      where: { 'previousPublicFilenames.name': { equals: name } },
      select: { publicFilename: true, mimeType: true },
    })
    const target = previous.docs[0]
    const current = target?.publicFilename
    // 301 seulement vers un PDF servi : un ancien nom ne révèle pas le nom d’un PDF retiré.
    return current &&
      current !== name &&
      isPdfMime(target.mimeType) &&
      (await isAttachedToPublishedPage(payload, target.id))
      ? { status: 'moved', to: current }
      : { status: 'missing' }
  }

  if (!isPdfMime(media.mimeType) || !media.filename || !media.publicFilename) {
    return { status: 'missing' }
  }
  if (!(await isAttachedToPublishedPage(payload, media.id))) return { status: 'missing' }

  const visibility = (media.searchVisibility ?? 'index') as SearchVisibility
  return {
    status: 'ok',
    doc: {
      id: media.id,
      publicFilename: media.publicFilename,
      filename: media.filename,
      filesize: media.filesize ?? null,
      updatedAt: media.updatedAt,
      searchVisibility: visibility,
      canonicalUrl: visibility === 'canonical-to-page' ? await canonicalUrl(payload, media) : null,
    },
  }
}
