/**
 * Nom public d’un PDF (`/documents/<nom>`), découplé du nom du fichier stocké.
 * Fonctions pures : utilisées par la médiathèque (préremplissage, validation) et la route.
 */

/** `ajm-` + segments `[a-z0-9]` séparés par un tiret + `.pdf`. Aucune barre, aucun point interne. */
export const PUBLIC_FILENAME_PATTERN = /^ajm-[a-z0-9]+(?:-[a-z0-9]+)*\.pdf$/
export const PUBLIC_FILENAME_MAX = 80

const EXTENSION = '.pdf'
const PREFIX = 'ajm-'
const FALLBACK_BASE = 'document'

export function isValidPublicFilename(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length <= PUBLIC_FILENAME_MAX &&
    PUBLIC_FILENAME_PATTERN.test(value)
  )
}

/** Vrai si le nom contient une année sur 4 chiffres (segment entier), ex. `-2018-` ou `-2018.pdf`. */
export function hasYearSegment(value: string): boolean {
  return /(?:^|-)\d{4}(?=-|\.pdf$)/.test(value)
}

/** Nom d’origine → base normalisée (`[a-z0-9-]`), sans extension ni préfixe. */
function normalizeBase(original: string): string {
  const withoutExtension = original.trim().replace(/\.[a-z0-9]{1,5}$/i, '')
  const ascii = withoutExtension
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  const base = ascii.startsWith(PREFIX) ? ascii.slice(PREFIX.length) : ascii === 'ajm' ? '' : ascii
  return base.replace(/^-+/, '') || FALLBACK_BASE
}

function build(base: string, suffix: string): string {
  const room = PUBLIC_FILENAME_MAX - PREFIX.length - EXTENSION.length - suffix.length
  const trimmed = base.slice(0, room).replace(/-+$/, '') || FALLBACK_BASE
  return `${PREFIX}${trimmed}${suffix}${EXTENSION}`
}

/**
 * Propose un nom public depuis le nom d’origine du fichier.
 * Minuscules, accents retirés, tout caractère hors `[a-z0-9]` → `-`, préfixe `ajm-`, `.pdf`.
 * Si le nom est déjà pris : `-2`, `-3`…
 */
export function toPublicFilename(
  original: string,
  isTaken: (candidate: string) => boolean = () => false,
): string {
  const base = normalizeBase(original)
  let candidate = build(base, '')
  for (let n = 2; n < 1000 && isTaken(candidate); n++) candidate = build(base, `-${n}`)
  return candidate
}

/** Suffixe le plus long essayé par `toPublicFilename` (`-999`). */
const LONGEST_SUFFIX = '-999'

/**
 * Début commun à tous les candidats de `toPublicFilename` pour ce nom d’origine (avec ou sans
 * suffixe `-n`) : sert à chercher en base les noms déjà pris, même quand la base est tronquée.
 */
export function publicFilenameStem(original: string): string {
  return build(normalizeBase(original), LONGEST_SUFFIX).slice(
    0,
    -(LONGEST_SUFFIX.length + EXTENSION.length),
  )
}
