'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'

import { Glyph } from '@/components/ui/Glyph'
import { wrapPartnerOffset } from '@/lib/partner-marquee'

const SPEED = 30
const HOLD_MS = 3000
const TWEEN_MS = 450

type Rail = {
  el: HTMLDivElement
  list: HTMLUListElement
  copy: HTMLUListElement
  half: number
  loop: boolean
  pos: number
  last: number
  direction: number
  hover: boolean
  focus: boolean
  holdUntil: number
  drag: { x: number; from: number; id: number; moved: boolean } | null
  tween: { from: number; to: number; start: number } | null
  suppressClick: boolean
}

export function PartnerMarquee({
  rows,
  rtl,
  labels,
}: {
  rows: { items: ReactNode; duplicate: ReactNode }[]
  rtl: boolean
  labels: { pause: string; play: string; previous: string; next: string }
}) {
  const root = useRef<HTMLDivElement>(null)
  const pausedRef = useRef(false)
  const navigate = useRef<(direction: number) => void>(() => {})
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const container = root.current
    if (!container) return
    const motion = window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sign = rtl ? -1 : 1
    const rails: Rail[] = Array.from(
      container.querySelectorAll<HTMLDivElement>('[data-partner-rail]'),
    ).map((el, i) => ({
      el,
      list: el.querySelector<HTMLUListElement>('[data-partner-list]')!,
      copy: el.querySelector<HTMLUListElement>('[data-partner-copy]')!,
      half: 0,
      loop: false,
      pos: 0,
      last: 0,
      direction: i === 0 ? 1 : -1,
      hover: false,
      focus: false,
      holdUntil: 0,
      drag: null,
      tween: null,
      suppressClick: false,
    }))
    const read = (r: Rail) => Math.max(0, sign * r.el.scrollLeft)
    const apply = (r: Rail) => {
      const max = Math.max(0, r.el.scrollWidth - r.el.clientWidth)
      if (r.loop) r.pos = wrapPartnerOffset(r.pos, r.half)
      else r.pos = Math.min(max, Math.max(0, r.pos))
      r.el.scrollLeft = sign * r.pos
      r.last = read(r)
    }
    const measure = () => {
      rails.forEach((r, i) => {
        const wasLooping = r.loop
        r.half = r.list.offsetWidth
        r.loop = motion.matches && r.half > r.el.clientWidth + 1
        r.copy.hidden = !r.loop
        if (r.loop && !wasLooping && i === 1) r.pos = r.half * 0.37
        if (!r.loop) r.tween = null
        apply(r)
      })
    }
    const controller = new AbortController()
    const options = { signal: controller.signal }
    const observer = new ResizeObserver(measure)
    rails.forEach((r) => {
      observer.observe(r.el)
      observer.observe(r.list)
    })
    measure()
    motion.addEventListener('change', measure, options)
    let raf = 0
    let previous = 0
    // L'observateur déclenche le premier frame uniquement quand le défilé est visible.
    let inView = false
    const frame = (now: number) => {
      raf = 0
      if (!inView || document.hidden) {
        previous = 0
        return
      }
      const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0
      previous = now
      rails.forEach((r) => {
        if (r.tween) {
          const t = Math.min((now - r.tween.start) / TWEEN_MS, 1)
          r.pos = r.tween.from + (r.tween.to - r.tween.from) * (1 - (1 - t) ** 3)
          if (t >= 1) r.tween = null
          apply(r)
        } else if (
          motion.matches &&
          r.loop &&
          !pausedRef.current &&
          !r.hover &&
          !r.focus &&
          !r.drag &&
          now > r.holdUntil
        ) {
          r.pos += SPEED * dt * r.direction
          apply(r)
        }
      })
      if ((motion.matches && rails.some((r) => r.loop)) || rails.some((r) => r.tween)) {
        raf = requestAnimationFrame(frame)
      } else previous = 0
    }
    const wake = () => {
      if (
        !raf &&
        inView &&
        !document.hidden &&
        ((motion.matches && rails.some((r) => r.loop)) || rails.some((r) => r.tween))
      ) {
        raf = requestAnimationFrame(frame)
      }
    }
    const sleep = () => {
      cancelAnimationFrame(raf)
      raf = 0
      previous = 0
      // Ne pas reprendre une transition expirée avec un saut de position.
      rails.forEach((r) => {
        r.tween = null
      })
    }
    const visibility = new IntersectionObserver(([entry]) => {
      inView = Boolean(entry?.isIntersecting)
      if (inView && !document.hidden) wake()
      else sleep()
    })
    visibility.observe(container)
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) sleep()
        else wake()
      },
      options,
    )
    motion.addEventListener('change', wake, options)
    // Un redimensionnement peut rendre à nouveau une rangée assez longue pour boucler.
    const animationResize = new ResizeObserver(wake)
    rails.forEach((r) => animationResize.observe(r.el))

    rails.forEach((r) => {
      const { el } = r
      const hold = () => {
        r.holdUntil = performance.now() + HOLD_MS
      }
      el.addEventListener(
        'scroll',
        () => {
          const x = read(r)
          if (Math.abs(x - r.last) < 1) return
          r.pos = x
          r.last = x
          r.tween = null
          hold()
        },
        { ...options, passive: true },
      )
      el.addEventListener(
        'mouseenter',
        () => {
          r.hover = true
        },
        options,
      )
      el.addEventListener(
        'mouseleave',
        () => {
          r.hover = false
        },
        options,
      )
      el.addEventListener(
        'focusin',
        () => {
          r.focus = true
          r.tween = null
        },
        options,
      )
      el.addEventListener(
        'focusout',
        (event) => {
          r.focus = event.relatedTarget instanceof Node && el.contains(event.relatedTarget)
          hold()
        },
        options,
      )
      el.addEventListener('dragstart', (event) => event.preventDefault(), options)
      el.addEventListener(
        'mousedown',
        (event) => {
          if (event.target instanceof Element && event.target.closest('[data-partner-copy]'))
            event.preventDefault()
        },
        options,
      )
      el.addEventListener(
        'pointerdown',
        (event) => {
          if (event.pointerType !== 'mouse' || event.button !== 0) return
          r.suppressClick = false
          r.tween = null
          r.pos = read(r)
          r.drag = { x: event.clientX, from: r.pos, id: event.pointerId, moved: false }
        },
        options,
      )
      el.addEventListener(
        'pointermove',
        (event) => {
          const drag = r.drag
          if (!drag || event.pointerId !== drag.id) return
          const dx = event.clientX - drag.x
          if (!drag.moved && Math.abs(dx) > 4) {
            drag.moved = true
            el.setPointerCapture(drag.id)
            el.classList.add('is-dragging')
          }
          if (drag.moved) {
            r.pos = drag.from - sign * dx
            apply(r)
          }
        },
        options,
      )
      const end = (event: PointerEvent) => {
        if (!r.drag || event.pointerId !== r.drag.id) return
        r.suppressClick = r.drag.moved
        r.drag = null
        el.classList.remove('is-dragging')
        hold()
      }
      window.addEventListener('pointerup', end, options)
      window.addEventListener('pointercancel', end, options)
      el.addEventListener('lostpointercapture', end, options)
      el.addEventListener(
        'click',
        (event) => {
          if (r.suppressClick && event.detail !== 0) {
            r.suppressClick = false
            event.preventDefault()
            event.stopPropagation()
          }
        },
        { ...options, capture: true },
      )
    })
    navigate.current = (direction) => {
      const now = performance.now()
      rails.forEach((r) => {
        const step = Math.min(r.el.clientWidth * 0.8, 560)
        const from = r.tween ? r.tween.to : r.pos
        const target = from + direction * step
        if (reduced.matches) {
          r.tween = null
          r.pos = target
          apply(r)
        } else {
          r.tween = { from: r.pos, to: target, start: now }
          wake()
        }
        r.holdUntil = now + TWEEN_MS + HOLD_MS
      })
    }
    return () => {
      controller.abort()
      observer.disconnect()
      animationResize.disconnect()
      visibility.disconnect()
      sleep()
      navigate.current = () => {}
    }
  }, [rows, rtl])

  function togglePause() {
    pausedRef.current = !pausedRef.current
    setPaused(pausedRef.current)
  }

  return (
    <div ref={root}>
      {rows.map((row, i) => (
        <div key={i} id={`partners-rail-${i + 1}`} data-partner-rail className="partner-rail">
          <div className="flex w-max">
            <ul data-partner-list className="partner-rail-list">
              {row.items}
            </ul>
            <ul data-partner-copy hidden aria-hidden="true" className="partner-rail-list">
              {row.duplicate}
            </ul>
          </div>
        </div>
      ))}
      <div className="mt-4 flex items-center gap-4">
        <button
          type="button"
          onClick={togglePause}
          aria-pressed={paused}
          className="hidden min-h-11 items-center gap-2 rounded-md px-3 text-label font-semibold text-brand-strong hover:bg-bg-subtle can-animate:inline-flex"
        >
          <Glyph name={paused ? 'play' : 'pause'} size={16} />
          {paused ? labels.play : labels.pause}
        </button>
        <div className="ms-auto hidden gap-2 md:flex">
          {([-1, 1] as const).map((direction) => (
            <button
              key={direction}
              type="button"
              aria-label={direction === -1 ? labels.previous : labels.next}
              aria-controls={rows.map((_, i) => `partners-rail-${i + 1}`).join(' ')}
              onClick={() => navigate.current(direction)}
              className="grid size-12 place-items-center rounded-full border-[1.5px] border-border bg-surface text-fg transition-colors hover:border-brand-strong hover:text-brand-strong"
            >
              <Glyph name={direction === -1 ? 'arrow-left' : 'arrow-right'} size={20} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
