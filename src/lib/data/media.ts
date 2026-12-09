import type { Media } from '@/payload-types'

export type MediaSize = 'thumbnail' | 'card' | 'large' | 'og'

export type ImageData = {
  src: string
  width: number
  height: number
  alt: string
  caption?: string | null
  credit?: string | null
  isVideo: boolean
  mimeType?: string | null
  /** Point focal (%), pour le recadrage object-cover. */
  focal?: { x: number; y: number } | null
}

/**
 * Payload renvoie des URLs absolues (serverURL). Les fichiers servis par le site lui-même sont
 * ramenés à un chemin relatif pour next/image (localPatterns) ; les URLs externes (Blob) restent intactes.
 */
function toRelative(url: string): string {
  const site = process.env.NEXT_PUBLIC_SITE_URL
  if (!site) return url
  try {
    const parsed = new URL(url, site)
    return parsed.origin === new URL(site).origin ? `${parsed.pathname}${parsed.search}` : url
  } catch {
    return url
  }
}

export function isMedia(value: unknown): value is Media {
  return typeof value === 'object' && value !== null && 'url' in value && 'id' in value
}

/** Données d’image prêtes pour next/image (taille dérivée si disponible). */
export function toImage(value: unknown, size?: MediaSize): ImageData | null {
  if (!isMedia(value) || !value.url) return null
  const variant = size ? value.sizes?.[size] : undefined
  const src = toRelative(variant?.url ?? value.url)
  const width = (variant?.url ? variant.width : value.width) ?? 1600
  const height = (variant?.url ? variant.height : value.height) ?? 1000
  return {
    src,
    width,
    height,
    alt: value.alt ?? '',
    caption: value.caption,
    credit: value.credit,
    isVideo: Boolean(value.mimeType?.startsWith('video/')),
    mimeType: value.mimeType,
    focal:
      typeof value.focalX === 'number' && typeof value.focalY === 'number'
        ? { x: value.focalX, y: value.focalY }
        : null,
  }
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
  return `${base}${path.startsWith('/') ? '' : '/'}${path}`
}
