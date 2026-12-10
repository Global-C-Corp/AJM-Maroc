import { cx } from '@/lib/cx'

import type { Zellige } from './ZelligeDefs'

/**
 * Aplat de zellige remplissant son conteneur (positionné). Sert de fond aux fenêtres des projets
 * et d’illustration de remplacement quand une publication n’a pas d’image.
 */
export function ZelligePanel({
  zellige,
  shade,
  className,
}: {
  zellige: Zellige
  /** Voile sombre en bas (lisibilité d’une pastille posée dessus). */
  shade?: boolean
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 200 160"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      className={cx('absolute inset-0 size-full', className)}
    >
      <rect width="200" height="160" fill={`url(#ajm-${zellige})`} />
      {shade ? <rect width="200" height="160" fill="url(#ajm-sh)" /> : null}
    </svg>
  )
}
