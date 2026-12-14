import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  type AttachmentRow,
  getPostDocuments,
  getProjectDocuments,
  groupByYear,
  toDocumentView,
} from '@/lib/documents/data'
import {
  documentLanguageLabel,
  documentMonthParts,
  formatDocumentMonth,
  formatFileSize,
  plural,
} from '@/lib/documents/format'
import { getDictionary } from '@/lib/i18n'
import type { Media, Post } from '@/payload-types'

/** Médias et lignes de test construits en mémoire (aucune base). */
function pdf(id: number, publicFilename: string | null, extra: Partial<Media> = {}): Media {
  return {
    id,
    publicFilename,
    mimeType: 'application/pdf',
    filesize: 3_240_000,
    filename: `${publicFilename ?? 'x'}`,
    url: `/api/media/file/${publicFilename}`,
    updatedAt: '2026-01-01T00:00:00.000Z',
    createdAt: '2026-01-01T00:00:00.000Z',
    ...extra,
  } as Media
}

function row(id: string, file: Media | number, extra: Partial<AttachmentRow> = {}): AttachmentRow {
  return {
    id,
    file,
    title: `Titre ${id}`,
    documentType: 'brochure',
    language: 'fr',
    date: '2018-06-01T12:00:00.000Z',
    ...extra,
  } as AttachmentRow
}

function publishedPost(id: number, slug: string): Post {
  return { id, slug, title: `Article ${id}`, status: 'published', translations: {} } as Post
}

let warn: ReturnType<typeof vi.spyOn>
beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => warn.mockRestore())

describe('format', () => {
  it('taille en Mo (1 décimale) ou ko (entier), selon la langue', () => {
    expect(formatFileSize(3_240_000, 'fr')).toMatch(/^3,2\sMo$/)
    expect(formatFileSize(3_240_000, 'en')).toBe('3.2 MB')
    expect(formatFileSize(48_400, 'fr')).toMatch(/^48\sko$/)
    expect(formatFileSize(200, 'en')).toBe('1 kB')
    expect(formatFileSize(0, 'fr')).toBeNull()
    expect(formatFileSize(null, 'fr')).toBeNull()
  })

  it('langue et mois avec majuscule', () => {
    expect(documentLanguageLabel('fr', 'fr')).toBe('Français')
    expect(documentLanguageLabel('fr', 'en')).toBe('French')
    expect(formatDocumentMonth('2018-06-01T12:00:00.000Z', 'fr')).toBe('Juin 2018')
    expect(formatDocumentMonth('2018-06-01T12:00:00.000Z', 'en')).toBe('June 2018')
    expect(formatDocumentMonth(null, 'fr')).toBeNull()
  })

  it('mois ISO au fuseau du Maroc (minuit local saisi en UTC+1)', () => {
    expect(documentMonthParts('2021-11-30T23:00:00.000Z')).toEqual({
      year: '2021',
      month: '2021-12',
    })
    expect(documentMonthParts('nope')).toBeNull()
  })

  it('pluriels via Intl.PluralRules', () => {
    const count = getDictionary('fr').documents.count
    expect(plural(count, 1, 'fr')).toBe('1 document PDF')
    expect(plural(count, 2, 'fr')).toBe('2 documents PDF')
    expect(plural(getDictionary('en').documents.count, 1, 'en')).toBe('1 PDF document')
    const ar = getDictionary('ar').documents.count
    expect(plural(ar, 2, 'ar')).toBe(ar.two)
    expect(plural(ar, 3, 'ar')).toBe('3 وثائق PDF')
  })
})

describe('toDocumentView', () => {
  it('objet prêt à afficher, URL publique sous /documents/', () => {
    const view = toDocumentView(row('r1', pdf(7, 'ajm-madem-2018.pdf')), 'fr', {
      projectSlug: 'madem',
    })
    expect(view).toMatchObject({
      key: 'doc-7',
      url: '/documents/ajm-madem-2018.pdf',
      title: 'Titre r1',
      titleLang: null,
      typeLabel: 'Brochure',
      sizeLabel: expect.stringMatching(/^3,2\sMo$/),
      languageLabel: 'Français',
      hreflang: 'fr',
      dateLabel: 'Juin 2018',
      dateISO: '2018-06',
      year: '2018',
      related: null,
      projectSlug: 'madem',
      thumbnail: null,
      searchVisibility: 'index',
    })
  })

  it('ignore (avec avertissement) un média non PDF, sans nom public ou non chargé', () => {
    expect(toDocumentView(row('a', pdf(1, 'ajm-x.pdf', { mimeType: 'image/png' })), 'fr')).toBe(
      null,
    )
    expect(toDocumentView(row('b', pdf(2, null)), 'fr')).toBeNull()
    expect(toDocumentView(row('c', 3), 'fr')).toBeNull()
    expect(warn).toHaveBeenCalledTimes(3)
  })

  it('titre de repli marqué lang="fr" hors français', () => {
    const untranslated = { titles: new Set(['r1']), descriptions: new Set<string>() }
    const r = row('r1', pdf(7, 'ajm-x-2018.pdf'), { description: 'Desc' })
    expect(toDocumentView(r, 'en', { untranslated })).toMatchObject({
      titleLang: 'fr',
      descriptionLang: null,
    })
    expect(toDocumentView(r, 'fr', { untranslated })?.titleLang).toBeNull()
  })

  it('« Lié à » seulement vers un article publié dans la langue, jamais vers lui-même', () => {
    const post = publishedPost(10, 'juin-2018')
    const r = row('r1', pdf(7, 'ajm-x-2018.pdf'), { relatedPost: post })
    expect(toDocumentView(r, 'fr')?.related).toEqual({
      label: 'Article 10',
      href: '/actualites/juin-2018/',
    })
    // Pas de traduction anglaise relue : pas de lien.
    expect(toDocumentView(r, 'en')?.related).toBeNull()
    expect(toDocumentView(r, 'fr', { currentPostId: 10 })?.related).toBeNull()
    const draft = { ...post, status: 'draft' } as Post
    expect(
      toDocumentView(row('r2', pdf(8, 'ajm-y.pdf'), { relatedPost: draft }), 'fr')?.related,
    ).toBeNull()
  })
})

describe('getProjectDocuments / getPostDocuments', () => {
  const a = pdf(1, 'ajm-a-2018.pdf')
  const b = pdf(2, 'ajm-b-2016.pdf')
  const c = pdf(3, 'ajm-c-2019.pdf')

  it('langue de la page d’abord, ordre du tableau conservé', () => {
    const project = {
      slug: 'madem',
      attachments: [
        row('1', a, { language: 'en' }),
        row('2', b),
        row('3', c, { language: 'en' }),
        row('4', pdf(4, 'ajm-d.pdf')),
      ],
    }
    expect(getProjectDocuments(project, 'fr').map((d) => d.mediaId)).toEqual([2, 4, 1, 3])
    expect(getProjectDocuments(project, 'en').map((d) => d.mediaId)).toEqual([1, 3, 2, 4])
  })

  it('article : union avec les documents du projet liés à lui, sans doublon', () => {
    const post = {
      id: 10,
      attachments: [row('p1', a, { title: 'Titre article' }), row('p2', c)],
    }
    const project = {
      slug: 'madem',
      attachments: [
        row('j1', a, { relatedPost: 10, title: 'Titre projet' }),
        row('j2', b, { relatedPost: publishedPost(10, 'juin-2018') }),
        row('j3', pdf(5, 'ajm-e.pdf'), { relatedPost: 11 }),
      ],
    }
    const docs = getPostDocuments(post, project, 'fr')
    expect(docs.map((d) => d.mediaId)).toEqual([1, 3, 2])
    expect(docs[0].title).toBe('Titre article')
    // Le lien « Lié à » vers l’article affiché est retiré.
    expect(docs[2].related).toBeNull()
    expect(getPostDocuments({ id: 12, attachments: null }, project, 'fr')).toEqual([])
    expect(getPostDocuments({ id: 10, attachments: null }, null, 'fr')).toEqual([])
  })

  it('regroupement par année, plus récente d’abord, sans date à la fin', () => {
    const docs = getProjectDocuments(
      {
        slug: 'x',
        attachments: [
          row('1', a, { date: '2016-06-01T12:00:00.000Z' }),
          row('2', b, { date: null }),
          row('3', c, { date: '2019-03-01T12:00:00.000Z' }),
          row('4', pdf(4, 'ajm-d.pdf'), { date: '2016-01-01T12:00:00.000Z' }),
        ],
      },
      'fr',
    )
    expect(groupByYear(docs).map((g) => [g.year, g.docs.map((d) => d.mediaId)])).toEqual([
      ['2019', [3]],
      ['2016', [1, 4]],
      [null, [2]],
    ])
  })
})
