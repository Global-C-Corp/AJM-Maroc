/**
 * Motif décoratif d’arcades (arcs outrepassés inspirés de l’architecture marocaine).
 * Purement décoratif : aria-hidden, aucun JS, aucune image téléchargée.
 */
export function ArcadeMotif({ className }: { className?: string }) {
  const arches = Array.from({ length: 6 }, (_, i) => i)
  return (
    <svg
      className={className}
      viewBox="0 0 600 400"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id="ajm-zellige" width="40" height="40" patternUnits="userSpaceOnUse">
          <path
            d="M20 2 L25 15 L38 20 L25 25 L20 38 L15 25 L2 20 L15 15 Z"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeWidth="1.2"
          />
        </pattern>
      </defs>
      <rect width="600" height="400" fill="url(#ajm-zellige)" />
      {arches.map((i) => {
        const x = 20 + i * 96
        return (
          <g key={i}>
            <path
              d={`M${x} 400 V215 C${x} 160 ${x + 12} 132 ${x + 38} 122 C${x + 16} 112 ${x + 16} 96 ${x + 38} 88 C${x + 60} 96 ${x + 60} 112 ${x + 38} 122 C${x + 64} 132 ${x + 76} 160 ${x + 76} 215 V400`}
              fill="currentColor"
              fillOpacity="0.06"
              stroke="currentColor"
              strokeOpacity="0.35"
              strokeWidth="2"
            />
            <path
              d={`M${x + 10} 400 V222 C${x + 10} 178 ${x + 22} 150 ${x + 38} 142 C${x + 54} 150 ${x + 66} 178 ${x + 66} 222 V400`}
              fill="none"
              stroke="var(--color-accent)"
              strokeOpacity="0.7"
              strokeWidth="2"
            />
          </g>
        )
      })}
    </svg>
  )
}
