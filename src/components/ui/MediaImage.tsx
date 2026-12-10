import Image from 'next/image'

import { cx } from '@/lib/cx'
import { type MediaSize, toImage } from '@/lib/data/media'

type Props = {
  media: unknown
  size?: MediaSize
  sizes: string
  className?: string
  priority?: boolean
  /** Remplace l’alt du média (ex. "" pour une image décorative déjà décrite). */
  alt?: string
  fill?: boolean
}

/** Image Payload optimisée (next/image). Ne rend rien si le média est absent : pas de zone vide. */
export function MediaImage({ media, size, sizes, className, priority, alt, fill }: Props) {
  const image = toImage(media, size)
  if (!image || image.isVideo) return null
  const style = image.focal ? { objectPosition: `${image.focal.x}% ${image.focal.y}%` } : undefined
  const unoptimized = image.mimeType === 'image/svg+xml'

  if (fill) {
    return (
      <Image
        src={image.src}
        alt={alt ?? image.alt}
        fill
        sizes={sizes}
        className={cx('object-cover', className)}
        style={style}
        priority={priority}
        unoptimized={unoptimized}
      />
    )
  }
  return (
    <Image
      src={image.src}
      alt={alt ?? image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      className={className}
      style={style}
      priority={priority}
      unoptimized={unoptimized}
    />
  )
}
