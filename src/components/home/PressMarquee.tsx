'use client'

import { type ReactNode, useState } from 'react'

import { Glyph } from '@/components/ui/Glyph'

/**
 * Défilement horizontal continu (desktop). Pause : survol, focus clavier, bouton dédié
 * (WCAG 2.2.2). Mobile et `prefers-reduced-motion` : liste défilable au toucher, sans animation.
 * La copie dupliquée (boucle visuelle) est masquée aux technologies d’assistance.
 */
export function PressMarquee({
  items,
  duplicate,
  labels,
}: {
  items: ReactNode
  duplicate: ReactNode
  labels: { pause: string; play: string }
}) {
  const [paused, setPaused] = useState(false)
  return (
    <div className="relative">
      <div className="group scrollbar-thin overflow-x-auto pb-4 motion-safe:md:overflow-hidden motion-safe:md:pb-0">
        <div
          className="flex w-max motion-safe:md:animate-marquee motion-safe:md:group-focus-within:[animation-play-state:paused] motion-safe:md:group-hover:[animation-play-state:paused] rtl:[--marquee-dir:-1]"
          style={paused ? { animationPlayState: 'paused' } : undefined}
        >
          <ul className="flex gap-4 pe-4">{items}</ul>
          <ul className="hidden gap-4 pe-4 motion-safe:md:flex" aria-hidden="true">
            {duplicate}
          </ul>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        className="mt-4 hidden min-h-11 items-center gap-2 rounded-md px-3 text-label font-semibold text-brand hover:bg-bg-subtle motion-safe:md:inline-flex"
      >
        <Glyph name={paused ? 'play' : 'pause'} size={16} />
        {paused ? labels.play : labels.pause}
      </button>
    </div>
  )
}
