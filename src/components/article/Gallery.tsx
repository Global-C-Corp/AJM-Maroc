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

type Labels = {
  open: string
  close: string
  previous: string
  next: string
  position: string
  /** « {n} photos. Cliquez sur une photo pour l’agrandir. » */
  hint: string
  /** « Voir les {n} autres photos » */
  more: string
}

/** Vignettes visibles avant « +N » (maquette : 6). */
const VISIBLE = 6

function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m))
}

const roundButton =
  'grid size-11 shrink-0 place-items-center rounded-full border-[1.5px] border-white/40 text-white transition-colors hover:bg-white/14'

/**
 * Galerie (maquette) : 6 vignettes, la dernière annonce « +N » ; visionneuse accessible
 * (Base UI Dialog : focus piégé, Échap, retour du focus). Flèches clavier adaptées au sens de
 * lecture (en RTL, ← = image suivante). Sans JavaScript, les vignettes restent des liens.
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
  const visible = images.slice(0, VISIBLE)
  const hidden = total - VISIBLE

  return (
    <figure>
      <ul
        className={cx(
          'grid gap-2.5',
          total === 1
            ? 'grid-cols-1'
            : total === 2
              ? 'grid-cols-2'
              : 'grid-cols-2 min-[561px]:grid-cols-3',
        )}
      >
        {visible.map((image, i) => {
          const more = i === VISIBLE - 1 && hidden > 0 ? hidden + 1 : 0
          const name = more
            ? fill(labels.more, { n: more })
            : fill(labels.open, { n: i + 1 }) + (image.alt ? ` — ${image.alt}` : '')
          return (
            <li key={image.id}>
              <a
                href={image.full.src}
                onClick={(event) => {
                  event.preventDefault()
                  setIndex(i)
                }}
                className="group relative block aspect-[4/3] cursor-zoom-in overflow-hidden rounded-md bg-blue-ribbon-900"
                aria-label={name}
              >
                <Image
                  src={image.thumb.src}
                  alt=""
                  fill
                  sizes="(min-width: 561px) 240px, 50vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
                {more ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 grid place-items-center bg-deep/72 font-heading text-[1.625rem] font-semibold text-white"
                  >
                    +{more}
                  </span>
                ) : null}
              </a>
            </li>
          )
        })}
      </ul>
      <figcaption className="mt-2.5 text-[0.875rem] leading-normal text-fg-muted">
        {caption ? `${caption} ` : null}
        {total > 1 ? fill(labels.hint, { n: total }) : null}
      </figcaption>

      <Dialog.Root open={index !== null} onOpenChange={(open) => !open && setIndex(null)}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-[rgb(8_14_38/0.86)] transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
          <Dialog.Popup
            onKeyDown={onKeyDown}
            className="on-brand fixed inset-0 z-50 m-auto flex h-fit max-h-[92vh] w-[min(1100px,94vw)] flex-col overflow-hidden rounded-lg bg-deep text-white transition-opacity duration-200 outline-none data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
          >
            {current ? (
              <>
                <div className="relative aspect-[3/2] max-h-[72vh] w-full">
                  <Image
                    key={current.id}
                    src={current.full.src}
                    alt={current.alt}
                    fill
                    sizes="(min-width: 1100px) 1100px, 94vw"
                    className="object-contain"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0 text-body-s">
                    {current.caption || current.credit ? (
                      <p>
                        {current.caption}
                        {current.caption && current.credit ? ' — ' : null}
                        {current.credit ? (
                          <span className="text-blue-ribbon-200">{current.credit}</span>
                        ) : null}
                      </p>
                    ) : null}
                    <Dialog.Title
                      className="text-[0.8125rem] font-normal text-blue-ribbon-200"
                      aria-live="polite"
                    >
                      {index !== null ? fill(labels.position, { n: index + 1, total }) : null}
                    </Dialog.Title>
                  </div>
                  <div className="flex gap-2">
                    {total > 1 ? (
                      <>
                        <button
                          type="button"
                          onClick={() => go(-1)}
                          className={roundButton}
                          aria-label={labels.previous}
                        >
                          <Glyph name="arrow-left" size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => go(1)}
                          className={roundButton}
                          aria-label={labels.next}
                        >
                          <Glyph name="arrow-right" size={18} />
                        </button>
                      </>
                    ) : null}
                    <Dialog.Close className={roundButton} aria-label={labels.close}>
                      <Glyph name="close" size={18} />
                    </Dialog.Close>
                  </div>
                </div>
              </>
            ) : null}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </figure>
  )
}
