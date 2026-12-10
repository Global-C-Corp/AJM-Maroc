'use client'

import { type RefObject, useCallback, useEffect, useState } from 'react'

import { Glyph } from '@/components/ui/Glyph'

/** Boutons précédent / suivant d’un rail horizontal (complément au défilement tactile / clavier). */
export function RailControls({
  targetId,
  labels,
}: {
  targetId: string
  labels: { previous: string; next: string }
}) {
  const [state, setState] = useState({ start: true, end: false })

  const getEl = useCallback(() => document.getElementById(targetId), [targetId])

  useEffect(() => {
    const el = getEl()
    if (!el) return
    const update = () => {
      const max = el.scrollWidth - el.clientWidth
      const pos = Math.abs(el.scrollLeft) // négatif en RTL
      setState({ start: pos <= 4, end: pos >= max - 4 })
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [getEl])

  const scroll = (direction: 1 | -1) => {
    const el = getEl()
    if (!el) return
    const rtl = getComputedStyle(el).direction === 'rtl'
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({
      left: direction * (rtl ? -1 : 1) * el.clientWidth * 0.85,
      behavior: reduce ? 'auto' : 'smooth',
    })
  }

  const button =
    'grid size-12 place-items-center rounded-full border-[1.5px] border-border bg-surface text-fg transition-colors hover:border-brand-strong hover:text-brand-strong disabled:cursor-default disabled:opacity-40 disabled:hover:border-border disabled:hover:text-fg'
  return (
    <div className="hidden gap-2 md:flex">
      <button
        type="button"
        className={button}
        onClick={() => scroll(-1)}
        disabled={state.start}
        aria-controls={targetId}
      >
        <Glyph name="arrow-left" size={20} label={labels.previous} />
      </button>
      <button
        type="button"
        className={button}
        onClick={() => scroll(1)}
        disabled={state.end}
        aria-controls={targetId}
      >
        <Glyph name="arrow-right" size={20} label={labels.next} />
      </button>
    </div>
  )
}

export type { RefObject }
