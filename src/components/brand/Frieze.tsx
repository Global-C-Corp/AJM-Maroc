import { cx } from '@/lib/cx'

import { ZELLIGES } from './ZelligeDefs'

/** Frise de quinze petites portes (bas du hero des actualités). */
export function Frieze({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1600 130"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
      className={cx('block h-[clamp(84px,9vw,120px)] w-full', className)}
    >
      {Array.from({ length: 15 }, (_, i) => (
        <use key={i} href={`#ajm-door-s-${ZELLIGES[i % 3]}`} x={55 + i * 107} />
      ))}
      <rect y="126" width="1600" height="4" className="fill-bg" />
    </svg>
  )
}
