'use client'

import { type ReactNode, useState } from 'react'

import { Glyph } from '@/components/ui/Glyph'

/**
 * Défilement horizontal continu (écrans avec survol). Pause : survol, focus clavier, bouton dédié
 * (WCAG 2.2.2). Écrans tactiles et `prefers-reduced-motion` : liste défilable, sans animation.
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
    <div>
      <div className="group scrollbar-none overflow-x-auto edge-fade can-animate:overflow-hidden">
        <div
          className="flex w-max rtl:[--marquee-dir:-1] can-animate:animate-marquee can-animate:group-focus-within:[animation-play-state:paused] can-animate:group-hover:[animation-play-state:paused]"
          style={paused ? { animationPlayState: 'paused' } : undefined}
        >
          <ul className="flex gap-4 pe-4">{items}</ul>
          <ul className="hidden gap-4 pe-4 can-animate:flex" aria-hidden="true">
            {duplicate}
          </ul>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        className="mt-3 hidden min-h-11 items-center gap-2 rounded-md px-3 text-label font-semibold text-brand-strong hover:bg-bg-subtle can-animate:inline-flex"
      >
        <Glyph name={paused ? 'play' : 'pause'} size={16} />
        {paused ? labels.play : labels.pause}
      </button>
    </div>
  )
}
