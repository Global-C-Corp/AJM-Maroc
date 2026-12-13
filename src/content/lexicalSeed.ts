/**
 * Petits constructeurs Lexical et dates pour les contenus de seed (jamais lus par le site).
 */

const text = (value: string) => ({
  type: 'text',
  text: value,
  format: 0,
  style: '',
  mode: 'normal',
  detail: 0,
  version: 1,
})
const base = { format: '', indent: 0, version: 1, direction: 'ltr' as const }

export const h2 = (value: string) => ({
  ...base,
  type: 'heading',
  tag: 'h2',
  children: [text(value)],
})

export const p = (value: string) => ({
  ...base,
  type: 'paragraph',
  textFormat: 0,
  textStyle: '',
  children: [text(value)],
})

export const ul = (items: readonly string[]) => ({
  ...base,
  type: 'list',
  listType: 'bullet',
  start: 1,
  tag: 'ul',
  children: items.map((item, i) => ({
    ...base,
    type: 'listitem',
    value: i + 1,
    children: [text(item)],
  })),
})

export const root = (children: unknown[]) => ({ root: { ...base, type: 'root', children } })

/** Dates à midi UTC : le jour reste le même quel que soit le fuseau d’affichage. */
export const day = (iso: string) => `${iso}T12:00:00.000Z`
