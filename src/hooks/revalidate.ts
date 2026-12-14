import { revalidateTag } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

/**
 * Tags de cache Next.js. Chaque mutation n’invalide que les surfaces concernées
 * (02_ARCHITECTURE.md › Cache et invalidation).
 */
export const cacheTags = {
  posts: 'posts',
  projects: 'projects',
  partners: 'partners',
  pressMedia: 'press-media',
  siteSettings: 'site-settings',
  media: 'media',
  /** Profils publics d’auteur (nom, fonction) lus par les articles. */
  users: 'users',
  /** Recherche des PDF publics de la route `/documents/<nom>`. */
  documents: 'documents',
} as const

export type CacheTag = (typeof cacheTags)[keyof typeof cacheTags]

export function revalidate(tags: readonly CacheTag[], log?: { info: (msg: string) => void }) {
  for (const tag of tags) {
    try {
      // `expire: 0` : la prochaine requête recalcule (contenu éditorial à jour immédiatement).
      revalidateTag(tag, { expire: 0 })
    } catch {
      // Hors contexte Next.js (seed, CLI Payload, tests) : rien à invalider.
    }
  }
  log?.info(`[revalidate] ${tags.join(', ')}`)
}

export const revalidateCollection =
  (tags: readonly CacheTag[]): CollectionAfterChangeHook =>
  ({ doc, context }) => {
    if (!context.skipRevalidate) revalidate(tags)
    return doc
  }

export const revalidateCollectionDelete =
  (tags: readonly CacheTag[]): CollectionAfterDeleteHook =>
  ({ doc }) => {
    revalidate(tags)
    return doc
  }

export const revalidateGlobal =
  (tags: readonly CacheTag[]): GlobalAfterChangeHook =>
  ({ doc }) => {
    revalidate(tags)
    return doc
  }
