import type { GalleryImage } from '@/components/article/Gallery'

import { toImage } from './media'

/** Médias Payload → images de galerie (vignette + grande taille). Les vidéos sont ignorées. */
export function toGalleryImages(values: unknown[] | null | undefined): GalleryImage[] {
  return (values ?? []).flatMap((value) => {
    const thumb = toImage(value, 'card')
    const full = toImage(value, 'large')
    if (!thumb || !full || thumb.isVideo) return []
    return [
      {
        id: (value as { id: number | string }).id,
        thumb: { src: thumb.src, width: thumb.width, height: thumb.height },
        full: { src: full.src, width: full.width, height: full.height },
        alt: full.alt,
        caption: full.caption,
        credit: full.credit,
      },
    ]
  })
}
