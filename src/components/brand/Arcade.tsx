import { cx } from '@/lib/cx'

import type { Zellige } from './ZelligeDefs'

/** Sept portes garnies de zellige (bas du hero de la landing). La porte centrale est agrandie. */
const doors: Array<{ x: number; z: Zellige; scale?: number }> = [
  { x: 140, z: 'zC' },
  { x: 360, z: 'zA' },
  { x: 580, z: 'zB' },
  { x: 800, z: 'zA', scale: 1.1 },
  { x: 1020, z: 'zB' },
  { x: 1240, z: 'zA' },
  { x: 1460, z: 'zC' },
]

export function Arcade({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1600 380"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
      className={cx('block aspect-[1600/380] min-h-[200px] w-full', className)}
    >
      {doors.map((door) =>
        door.scale ? (
          <use
            key={door.x}
            href={`#ajm-door-${door.z}`}
            transform={`translate(${door.x} 380) scale(${door.scale}) translate(0 -380)`}
          />
        ) : (
          <use key={door.x} href={`#ajm-door-${door.z}`} x={door.x} />
        ),
      )}
      <rect y="374" width="1600" height="6" className="fill-bg" />
    </svg>
  )
}
