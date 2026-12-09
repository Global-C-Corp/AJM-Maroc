'use client'

import { Dialog } from '@base-ui/react/dialog'
import { useDirection } from '@base-ui/react/direction-provider'
import Image from 'next/image'
import { useCallback, useState, type KeyboardEvent } from 'react'

import { Glyph } from '@/components/ui/Glyph'
import { cx } from '@/lib/cx'

export type GalleryImage = {
  id: string | number
  thumb: { src: string; width: number; height: number }
  full: { src: string; width: number; height: number }
  alt: string
  caption?: string | null
  credit?: string | null
}

type Labels = { open: string; close: string; previous: string; next: string; position: string }

function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m))
}

/**
 * Galerie + visionneuse accessible (Base UI Dialog : focus piégé, Échap, retour du focus).
 * Flèches clavier adaptées au sens de lecture (en RTL, ← = image suivante).
 * Sans JavaScript, les vignettes restent des liens vers l’image pleine taille.
 */
export function Gallery({
  images,
  caption,
  labels,
}: {
  images: GalleryImage[]
  caption?: string | null
  labels: Labels
}) {
  const [index, setIndex] = useState<number | null>(null)
  const direction = useDirection()
  const total = images.length
  const current = index === null ? null : images[index]

  const go = useCallback(
    (delta: number) => setIndex((i) => (i === null ? i : (i + delta + total) % total)),
    [total],
  )

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const forward = event.key === 'ArrowRight' ? 1 : -1
    go(direction === 'rtl' ? -forward : forward)
  }

  if (!total) return null

  return (
    <figure className="my-10">
      <ul
        className={cx(
          'grid gap-3',
          total === 1 ? 'grid-cols-1' : total === 2 ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-3',
        )}
      >
        {images.map((image, i) => (
          <li key={image.id}>
            <a
              href={image.full.src}
              onClick={(event) => {
                event.preventDefault()
                setIndex(i)
              }}
              className="group relative block aspect-[4/3] overflow-hidden rounded-md bg-bg-subtle"
              aria-label={fill(labels.open, { n: i + 1 }) + (image.alt ? ` — ${image.alt}` : '')}
            >
              <Image
                src={image.thumb.src}
                alt=""
                fill
                sizes="(min-width: 768px) 260px, 50vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </a>
          </li>
        ))}
      </ul>
      {caption ? (
        <figcaption className="mt-3 text-body-s text-fg-muted">{caption}</figcaption>
      ) : null}

      <Dialog.Root open={index !== null} onOpenChange={(open) => !open && setIndex(null)}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-deep/90 transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
          <Dialog.Popup
            onKeyDown={onKeyDown}
            className="fixed inset-0 z-50 flex flex-col text-white transition-opacity duration-200 outline-none data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
          >
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <Dialog.Title className="text-label font-semibold" aria-live="polite">
                {index !== null ? fill(labels.position, { n: index + 1, total }) : null}
              </Dialog.Title>
              <Dialog.Close
                aria-label={labels.close}
                className="inline-flex size-11 items-center justify-center rounded-md hover:bg-white/10 focus-visible:outline-accent"
              >
                <Glyph name="close" size={24} />
              </Dialog.Close>
            </div>
            {current ? (
              <div className="flex min-h-0 flex-1 items-center gap-2 px-2 pb-4 md:px-4">
                {total > 1 ? (
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label={labels.previous}
                    className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 focus-visible:outline-accent"
                  >
                    <Glyph name="chevron-left" size={24} />
                  </button>
                ) : null}
                <figure className="flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-3">
                  <div className="relative min-h-0 w-full flex-1">
                    <Image
                      key={current.id}
                      src={current.full.src}
                      alt={current.alt}
                      fill
                      sizes="100vw"
                      className="object-contain"
                    />
                  </div>
                  {current.caption || current.credit ? (
                    <figcaption className="max-w-3xl text-center text-body-s text-white/85">
                      {current.caption}
                      {current.caption && current.credit ? ' — ' : null}
                      {current.credit ? (
                        <span className="text-white/65">{current.credit}</span>
                      ) : null}
                    </figcaption>
                  ) : null}
                </figure>
                {total > 1 ? (
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label={labels.next}
                    className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 focus-visible:outline-accent"
                  >
                    <Glyph name="chevron-right" size={24} />
                  </button>
                ) : null}
              </div>
            ) : null}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </figure>
  )
}
