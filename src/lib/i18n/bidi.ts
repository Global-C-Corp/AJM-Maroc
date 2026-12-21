/**
 * Coordonnées à isoler en LTR dans un texte RTL : e-mail, URL, numéro de téléphone
 * international. Sans isolation, l’algorithme bidi peut déplacer le « + » ou inverser des groupes.
 */
const LTR_TOKEN =
  /([\w.+-]+@[\w-]+(?:\.[\w-]+)+|https?:\/\/[^\s<>"«»]+|\+ ?\d[\d\s().-]{5,}\d)/g

export type BidiPart = string | { ltr: string }

/** Découpe un texte en morceaux, les coordonnées étant marquées `{ ltr }`. */
export function isolateLtr(text: string): BidiPart[] {
  const parts: BidiPart[] = []
  let last = 0
  for (const match of text.matchAll(LTR_TOKEN)) {
    const index = match.index ?? 0
    if (index > last) parts.push(text.slice(last, index))
    parts.push({ ltr: match[0] })
    last = index + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts.length ? parts : [text]
}
