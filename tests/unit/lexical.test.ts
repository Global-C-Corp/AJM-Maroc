import { describe, expect, it } from 'vitest'

import { lexicalToPlainText, prepareLexical, type LexicalState } from '@/lib/translation/lexical'

const doc = (): LexicalState => ({
  root: {
    type: 'root',
    children: [
      {
        type: 'paragraph',
        children: [
          { type: 'text', text: 'Bonjour ', format: 0 },
          { type: 'text', text: 'le monde', format: 1 },
          {
            type: 'link',
            fields: { url: 'https://example.org' },
            children: [{ type: 'text', text: ' & lien' }],
          },
        ],
      },
      { type: 'heading', tag: 'h2', children: [{ type: 'text', text: 'Titre' }] },
      {
        type: 'list',
        listType: 'bullet',
        children: [
          {
            type: 'listitem',
            children: [
              { type: 'text', text: 'Un' },
              {
                type: 'list',
                children: [{ type: 'listitem', children: [{ type: 'text', text: 'Imbriqué' }] }],
              },
            ],
          },
        ],
      },
      { type: 'block', fields: { blockType: 'gallery', images: [4, 2], caption: 'Légende' } },
      { type: 'paragraph', children: [{ type: 'text', text: '   ' }] },
    ],
  },
})

describe('prepareLexical', () => {
  it('segmente par bloc et balise les nœuds texte multiples', () => {
    const { segments } = prepareLexical(doc())
    expect(segments).toEqual([
      '<x id="0">Bonjour </x><x id="1">le monde</x><x id="2"> &amp; lien</x>',
      'Titre',
      'Un',
      'Imbriqué',
      'Légende',
    ])
  })

  it('réinjecte la traduction sans toucher à la structure ni à la source', () => {
    const source = doc()
    const { segments, build } = prepareLexical(source)
    const translated = build(
      segments.map((s) => s.replace(/>([^<]+)</g, '>EN:$1<').replace(/^([^<].*)$/, 'EN:$1')),
    )
    const p = translated.root.children![0]
    expect(p.children![0].text).toBe('EN:Bonjour ')
    expect(p.children![1].text).toBe('EN:le monde')
    expect(p.children![1].format).toBe(1)
    expect(p.children![2].children![0].text).toBe('EN: & lien')
    expect((p.children![2].fields as { url: string }).url).toBe('https://example.org')
    expect(translated.root.children![1].tag).toBe('h2')
    const block = translated.root.children![3].fields as { images: number[]; caption: string }
    expect(block.images).toEqual([4, 2])
    expect(block.caption).toBe('EN:Légende')
    // La source n’est jamais modifiée.
    expect(source.root.children![0].children![0].text).toBe('Bonjour ')
  })

  it('repli sûr si le fournisseur perd les balises', () => {
    const { segments, build } = prepareLexical(doc())
    const translated = build(['Hello world & link', ...segments.slice(1)])
    const p = translated.root.children![0]
    expect(p.children![0].text).toBe('Hello world & link')
    expect(p.children![1].text).toBe('')
  })

  it('refuse un nombre de segments incohérent', () => {
    const { build } = prepareLexical(doc())
    expect(() => build(['un seul'])).toThrow()
  })

  it('texte brut', () => {
    expect(lexicalToPlainText(doc())).toContain('Bonjour le monde & lien')
    expect(lexicalToPlainText(null)).toBe('')
  })

  it('traduit les descriptions du programme, pas les horaires', () => {
    const source = {
      root: {
        type: 'root',
        children: [
          {
            type: 'block',
            fields: {
              blockType: 'programme',
              items: [
                { id: 'a', time: '15h30 – 16h00', text: 'Ouverture' },
                { id: 'b', time: '16h00 – 17h00', text: 'Conférence' },
              ],
            },
          },
        ],
      },
    }
    const { segments, build } = prepareLexical(source)
    expect(segments).toEqual(['Ouverture', 'Conférence'])
    const translated = build(segments.map((s) => `EN:${s}`))
    const items = (translated.root.children![0].fields as { items: Array<Record<string, string>> })
      .items
    expect(items.map((i) => i.text)).toEqual(['EN:Ouverture', 'EN:Conférence'])
    expect(items[0].time).toBe('15h30 – 16h00')
    expect(source.root.children[0].fields.items[0].text).toBe('Ouverture')
  })
})
