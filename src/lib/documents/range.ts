/**
 * En-tête `Range` (RFC 9110) : une seule plage d’octets.
 * Plusieurs plages ou syntaxe inconnue → `null` (réponse complète, autorisé par la RFC).
 */
export type ByteRange = { start: number; end: number }

export function parseRange(
  header: string | null | undefined,
  size: number,
): ByteRange | 'unsatisfiable' | null {
  if (!header) return null
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim())
  if (!match) return null
  const [, from, to] = match
  if (from === '' && to === '') return null

  if (from === '') {
    // Suffixe : les N derniers octets.
    const length = Number(to)
    if (length === 0) return 'unsatisfiable'
    return { start: Math.max(size - length, 0), end: size - 1 }
  }
  const start = Number(from)
  if (start >= size) return 'unsatisfiable'
  const end = to === '' ? size - 1 : Math.min(Number(to), size - 1)
  if (end < start) return null
  return { start, end }
}

export function contentRange({ start, end }: ByteRange, size: number): string {
  return `bytes ${start}-${end}/${size}`
}
