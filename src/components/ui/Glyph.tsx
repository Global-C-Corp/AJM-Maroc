/**
 * Glyphes d’interface monochromes (flèches, chevrons, fermeture, menu…).
 * Le set gratuit « Streamline Flex Color » ne contient pas ces glyphes de base :
 * ils sont dessinés ici au trait, dans le même esprit (traits arrondis).
 * TODO(AJM): remplacer par les glyphes Streamline Flex si une licence Pro est acquise.
 */
type GlyphName =
  | 'arrow-right'
  | 'arrow-left'
  | 'chevron-down'
  | 'chevron-right'
  | 'chevron-left'
  | 'close'
  | 'menu'
  | 'external'
  | 'check'
  | 'pause'
  | 'play'
  | 'globe'
  | 'download'

const paths: Record<GlyphName, string> = {
  'arrow-right': 'M5 12h14M13 6l6 6-6 6',
  'arrow-left': 'M19 12H5M11 6l-6 6 6 6',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-right': 'M9 6l6 6-6 6',
  'chevron-left': 'M15 6l-6 6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  menu: 'M4 7h16M4 12h16M4 17h16',
  external: 'M14 5h5v5M19 5l-8 8M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  pause: 'M9 6v12M15 6v12',
  play: 'M8 5.5v13l10-6.5z',
  download: 'M12 4v11M7 10l5 5 5-5M5 16.5V20h14v-3.5',
  globe:
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.5 9h17M3.5 15h17M12 3c2.5 2.4 3.6 5.4 3.6 9s-1.1 6.6-3.6 9c-2.5-2.4-3.6-5.4-3.6-9S9.5 5.4 12 3z',
}

/** Glyphes dont le sens dépend de la direction de lecture (retournés en RTL). */
const directional: ReadonlySet<GlyphName> = new Set([
  'arrow-right',
  'arrow-left',
  'chevron-right',
  'chevron-left',
  'external',
])

export function Glyph({
  name,
  size = 20,
  className,
  label,
}: {
  name: GlyphName
  size?: number
  className?: string
  label?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={[directional.has(name) ? 'directional-icon' : '', className]
        .filter(Boolean)
        .join(' ')}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <path d={paths[name]} />
    </svg>
  )
}
