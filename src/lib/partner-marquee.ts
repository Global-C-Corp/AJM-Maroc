/** Les deux rangées alternent les partenaires, dans l'ordre fourni par Payload. */
export function splitPartnerRows<T>(items: readonly T[]): [T[], T[]] {
  const rows: [T[], T[]] = [[], []]
  items.forEach((item, index) => rows[index % 2]!.push(item))
  return rows
}

/** Initiales neutres, jamais un faux logo ; les noms officiels restent visibles. */
export function partnerInitials(name: string): string {
  const words = name.normalize('NFC').match(/[\p{L}\p{N}]+/gu) ?? []
  if (words.length === 1) return Array.from(words[0]!).slice(0, 4).join('').toUpperCase()
  const meaningful = words.filter(
    (word) => !/^(de|du|des|la|le|les|l|d|et|of|the|and|à|au|en)$/i.test(word),
  )
  return (
    (meaningful.length ? meaningful : words)
      .slice(0, 4)
      .map((word) => Array.from(word)[0])
      .join('')
      .toUpperCase() || '—'
  )
}

/** Position logique (positive), indépendante du sens de lecture. */
export function wrapPartnerOffset(value: number, width: number): number {
  return width > 0 ? ((value % width) + width) % width : 0
}
