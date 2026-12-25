'use client'

import { useState } from 'react'

import { Glyph } from '@/components/ui/Glyph'
import { cx } from '@/lib/cx'

type Props = {
  embedUrl: string
  originalUrl: string
  provider: string
  title: string
  aspectRatio?: '16/9' | '4/3' | '1/1' | 'audio' | 'portrait' | null
  caption?: string | null
  labels: {
    load: string
    play: string
    notice: string
    open: string
    external: string
    newTab: string
  }
}

function fill(template: string, provider: string) {
  return template.replace('{provider}', provider)
}

const ratios: Record<string, string> = {
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '1/1': 'aspect-square',
  audio: 'h-[166px]',
  // Publication sociale : on demande au plugin Facebook une largeur de 500 px (sa valeur par défaut).
  portrait: 'mx-auto aspect-[3/4] max-w-[500px]',
}

/**
 * Contenu tiers chargé uniquement après action de l’utilisateur (aucun cookie tiers avant clic).
 * Un lien direct vers la plateforme reste toujours disponible.
 */
export function ExternalEmbed({
  embedUrl,
  originalUrl,
  provider,
  title,
  aspectRatio,
  caption,
  labels,
}: Props) {
  const [loaded, setLoaded] = useState(false)
  const ratio = ratios[aspectRatio ?? '16/9'] ?? ratios['16/9']
  const audio = aspectRatio === 'audio'
  return (
    <figure>
      <div className={cx('relative w-full overflow-hidden rounded-lg bg-deep', ratio)}>
        {loaded ? (
          <iframe
            src={embedUrl}
            title={title}
            className="absolute inset-0 size-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            loading="lazy"
          />
        ) : (
          <div
            className={cx(
              'on-brand absolute inset-0 flex items-center justify-center gap-4 p-5 text-center text-white',
              audio ? 'flex-row' : 'flex-col',
            )}
          >
            <button
              type="button"
              onClick={() => setLoaded(true)}
              aria-label={`${audio || aspectRatio === 'portrait' ? labels.load : labels.play} — ${title}`}
              className={cx(
                'grid shrink-0 place-items-center rounded-full bg-accent text-deep transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white',
                audio ? 'size-14' : 'size-[76px]',
              )}
            >
              <Glyph
                name="play"
                size={audio ? 22 : 28}
                className="translate-x-[2px] fill-current"
              />
            </button>
            <div className="flex max-w-md flex-col items-center gap-1.5">
              {!audio ? <p className="font-heading text-card">{title}</p> : null}
              <p className="text-label font-normal text-white/80">
                {fill(labels.notice, provider)}{' '}
                <a
                  href={originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-white underline underline-offset-[3px]"
                >
                  {fill(labels.open, provider)}
                  <span className="visually-hidden"> {labels.newTab}</span>
                </a>
              </p>
            </div>
          </div>
        )}
      </div>
      <figcaption className={cx(!caption && 'visually-hidden')}>
        {caption || fill(labels.external, provider)}
      </figcaption>
    </figure>
  )
}
