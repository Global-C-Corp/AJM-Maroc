'use client'

import { useState } from 'react'

import { AJMIcon } from '@/components/ui/Icon'
import { Glyph } from '@/components/ui/Glyph'
import { cx } from '@/lib/cx'

type Props = {
  embedUrl: string
  originalUrl: string
  provider: string
  title: string
  aspectRatio?: '16/9' | '4/3' | '1/1' | 'audio' | null
  caption?: string | null
  labels: { load: string; notice: string; open: string; external: string; newTab: string }
}

function fill(template: string, provider: string) {
  return template.replace('{provider}', provider)
}

const ratios: Record<string, string> = {
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '1/1': 'aspect-square',
  audio: 'h-[166px]',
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
  return (
    <figure className="my-10">
      <div className={cx('relative w-full overflow-hidden rounded-md bg-deep', ratio)}>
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
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white">
            {aspectRatio !== 'audio' ? <AJMIcon name="camera-video" size={40} /> : null}
            <p className="font-heading text-h3">{title}</p>
            <p className="max-w-md text-body-s text-white/80">{fill(labels.notice, provider)}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setLoaded(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-4 text-button text-on-accent hover:bg-accent-hover focus-visible:outline-accent"
              >
                <Glyph name="play" size={18} />
                {labels.load}
                <span className="visually-hidden"> — {title}</span>
              </button>
              <a
                href={originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-white/50 px-4 text-button text-white hover:bg-white/10 focus-visible:outline-accent"
              >
                {fill(labels.open, provider)}
                <Glyph name="external" size={16} />
                <span className="visually-hidden">{labels.newTab}</span>
              </a>
            </div>
          </div>
        )}
      </div>
      <figcaption className={cx('mt-3 text-body-s text-fg-muted', !caption && 'visually-hidden')}>
        {caption || fill(labels.external, provider)}
      </figcaption>
    </figure>
  )
}
