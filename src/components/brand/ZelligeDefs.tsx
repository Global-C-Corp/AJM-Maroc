/**
 * Définitions SVG partagées (maquettes AJM) : trois zelliges, dégradés d’ombre et portes en arc
 * outrepassé. Rendues une seule fois par page (SiteShell) ; les autres SVG les référencent par
 * `url(#ajm-zA)` / `href="#ajm-door-zA"`. Purement décoratif.
 *
 * Le SVG n’est pas en `display:none` (les motifs ne seraient plus peints) : il est réduit à 0 × 0.
 */
export const ZELLIGES = ['zA', 'zB', 'zC'] as const
export type Zellige = (typeof ZELLIGES)[number]

/** Zellige associé à une position (cycle A → C → B, comme dans la maquette des projets). */
export function zelligeAt(index: number): Zellige {
  return (['zA', 'zC', 'zB'] as const)[((index % 3) + 3) % 3]
}

const tiles: Record<Zellige, { ground: string; star: string; center: string; diamond: string }> = {
  zA: { ground: '#edf5ff', star: '#145dff', center: '#ffd528', diamond: '#88c0ff' },
  zB: { ground: '#ffd528', star: '#ffffff', center: '#145dff', diamond: '#0f38be' },
  zC: { ground: '#133495', star: '#b9d8ff', center: '#ffd528', diamond: '#2879ff' },
}

export function ZelligeDefs() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute overflow-hidden"
    >
      <defs>
        <path
          id="ajm-dm"
          d="M0-5L5 0 0 5-5 0ZM44-5L49 0 44 5 39 0ZM0 39L5 44 0 49-5 44ZM44 39L49 44 44 49 39 44Z"
        />
        <g id="ajm-star">
          <rect x="12" y="12" width="20" height="20" />
          <rect x="12" y="12" width="20" height="20" transform="rotate(45 22 22)" />
        </g>
        {ZELLIGES.map((z) => (
          <pattern key={z} id={`ajm-${z}`} width="44" height="44" patternUnits="userSpaceOnUse">
            <rect width="44" height="44" fill={tiles[z].ground} />
            <use href="#ajm-star" fill={tiles[z].star} />
            <rect
              x="18"
              y="18"
              width="8"
              height="8"
              fill={tiles[z].center}
              transform="rotate(45 22 22)"
            />
            <use href="#ajm-dm" fill={tiles[z].diamond} />
          </pattern>
        ))}
        {/* Ombre latérale dans l’embrasure des portes */}
        <linearGradient id="ajm-rv" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".4" />
          <stop offset=".38" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        {/* Voile bas des vignettes (lisibilité des pastilles) */}
        <linearGradient id="ajm-sh" x1="0" y1="0" x2="0" y2="1">
          <stop offset=".4" stopColor="#11225a" stopOpacity="0" />
          <stop offset="1" stopColor="#11225a" stopOpacity=".7" />
        </linearGradient>

        {/* Grande porte (arcade du hero), base à y = 380 */}
        <path id="ajm-arch-l" d="M-80 380V200A90 90 0 1 1 80 200V380Z" />
        <path id="ajm-frame-l" d="M-96 380V200A106 106 0 1 1 96 200V380Z" />
        {ZELLIGES.map((z) => (
          <g key={z} id={`ajm-door-${z}`}>
            <use href="#ajm-frame-l" fill="#d7e8ff" />
            <use href="#ajm-arch-l" fill={`url(#ajm-${z})`} />
            <use href="#ajm-arch-l" fill="url(#ajm-rv)" />
            <rect x="-104" y="368" width="208" height="12" fill="#edf5ff" />
          </g>
        ))}

        {/* Petite porte (frise des actualités), base à y = 130 */}
        <path id="ajm-arch-s" d="M-40 130V70A45 45 0 1 1 40 70V130Z" />
        <path id="ajm-frame-s" d="M-48 130V70A53 53 0 1 1 48 70V130Z" />
        {ZELLIGES.map((z) => (
          <g key={z} id={`ajm-door-s-${z}`}>
            <use href="#ajm-frame-s" fill="#d7e8ff" />
            <use href="#ajm-arch-s" fill={`url(#ajm-${z})`} />
            <use href="#ajm-arch-s" fill="url(#ajm-rv)" />
          </g>
        ))}
      </defs>
    </svg>
  )
}
