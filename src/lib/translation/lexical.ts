/**
 * Découpage d’un document Lexical en segments traduisibles, puis réinjection.
 *
 * - On ne traduit jamais le document comme une chaîne plate.
 * - Un segment = un élément de niveau bloc (paragraphe, titre, citation, élément de liste).
 * - Les nœuds texte d’un segment sont balisés `<x id="n">…</x>` pour que le fournisseur
 *   garde la correspondance (gras, liens…). Tout le reste (type de bloc, niveau de titre,
 *   URLs, IDs de médias, galeries, embeds, métadonnées) est copié tel quel.
 */

type LexicalNode = {
  type?: string
  text?: string
  children?: LexicalNode[]
  fields?: Record<string, unknown>
  [key: string]: unknown
}

export type LexicalState = { root: LexicalNode }

const TEXT_BLOCKS = new Set(['paragraph', 'heading', 'quote', 'listitem'])
/** Champs texte de blocs personnalisés à traduire (légendes, titres). */
const BLOCK_TEXT_FIELDS = ['caption', 'title'] as const
/** Champs texte des lignes d’un tableau de bloc (ex. `items[].text` du programme). */
const BLOCK_ROW_TEXT_FIELDS = ['text'] as const

type Slot =
  | { kind: 'inline'; nodes: LexicalNode[] }
  | { kind: 'field'; owner: Record<string, unknown>; key: string }

export function isLexicalState(value: unknown): value is LexicalState {
  return (
    typeof value === 'object' &&
    value !== null &&
    'root' in value &&
    typeof (value as LexicalState).root === 'object'
  )
}

function collectInlineText(node: LexicalNode, out: LexicalNode[]) {
  for (const child of node.children ?? []) {
    if (child.type === 'text') out.push(child)
    else if (child.type === 'list')
      continue // listes imbriquées : segments séparés
    else if (child.children) collectInlineText(child, out)
  }
}

function walk(node: LexicalNode, slots: Slot[]) {
  if (node.type && TEXT_BLOCKS.has(node.type)) {
    const nodes: LexicalNode[] = []
    collectInlineText(node, nodes)
    if (nodes.some((n) => (n.text ?? '').trim().length > 0)) slots.push({ kind: 'inline', nodes })
    // Les listes imbriquées dans un élément de liste sont traitées ensuite.
    for (const child of node.children ?? []) if (child.type === 'list') walk(child, slots)
    return
  }
  if (node.type === 'block' && node.fields) {
    for (const key of BLOCK_TEXT_FIELDS) {
      const value = node.fields[key]
      if (typeof value === 'string' && value.trim())
        slots.push({ kind: 'field', owner: node.fields, key })
    }
    for (const value of Object.values(node.fields)) {
      if (!Array.isArray(value)) continue
      for (const row of value) {
        if (!row || typeof row !== 'object') continue
        const owner = row as Record<string, unknown>
        for (const key of BLOCK_ROW_TEXT_FIELDS) {
          const text = owner[key]
          if (typeof text === 'string' && text.trim()) slots.push({ kind: 'field', owner, key })
        }
      }
    }
    return
  }
  for (const child of node.children ?? []) walk(child, slots)
}

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const unescapeXml = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')

function slotToSegment(slot: Slot): string {
  if (slot.kind === 'field') return String(slot.owner[slot.key])
  if (slot.nodes.length === 1) return slot.nodes[0].text ?? ''
  return slot.nodes.map((n, i) => `<x id="${i}">${escapeXml(n.text ?? '')}</x>`).join('')
}

function applyToSlot(slot: Slot, translated: string) {
  if (slot.kind === 'field') {
    slot.owner[slot.key] = translated
    return
  }
  if (slot.nodes.length === 1) {
    slot.nodes[0].text = translated
    return
  }
  const parts = new Map<number, string>()
  for (const match of translated.matchAll(/<x id="(\d+)">([\s\S]*?)<\/x>/g)) {
    parts.set(Number(match[1]), unescapeXml(match[2]))
  }
  const complete = slot.nodes.every((_, i) => parts.has(i))
  if (complete) {
    slot.nodes.forEach((n, i) => (n.text = parts.get(i) ?? ''))
  } else {
    // Repli sûr : balises perdues par le fournisseur → texte complet dans le premier nœud.
    const plain = unescapeXml(translated.replace(/<\/?x[^>]*>/g, ''))
    slot.nodes.forEach((n, i) => (n.text = i === 0 ? plain : ''))
  }
}

/**
 * Prépare la traduction d’un état Lexical.
 * Retourne les segments à traduire et une fonction qui produit un NOUVEL état traduit
 * (l’état source n’est jamais modifié).
 */
export function prepareLexical(state: LexicalState): {
  segments: string[]
  build: (translated: string[]) => LexicalState
} {
  const probe = structuredClone(state)
  const probeSlots: Slot[] = []
  walk(probe.root, probeSlots)
  const segments = probeSlots.map(slotToSegment)

  return {
    segments,
    build(translated) {
      if (translated.length !== segments.length) {
        throw new Error(
          `Nombre de segments traduits incohérent (${translated.length}/${segments.length})`,
        )
      }
      const copy = structuredClone(state)
      const slots: Slot[] = []
      walk(copy.root, slots)
      slots.forEach((slot, i) => applyToSlot(slot, translated[i]))
      return copy
    },
  }
}

/** Texte brut d’un état Lexical (pour extraits, llms.txt, temps de lecture…). */
export function lexicalToPlainText(state: unknown): string {
  if (!isLexicalState(state)) return ''
  const slots: Slot[] = []
  walk(structuredClone(state).root, slots)
  return slots
    .map((s) =>
      s.kind === 'field' ? String(s.owner[s.key]) : s.nodes.map((n) => n.text ?? '').join(''),
    )
    .join('\n\n')
}
