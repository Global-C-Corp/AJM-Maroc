/**
 * Documents PDF affichés sur le site : pièces jointes d’un projet ou d’un article transformées en
 * objets prêts à afficher. Fonctions pures (aucun appel Payload) : testées en unitaire.
 */
import { postPath } from '@/lib/i18n/routes'
import { availableLocales } from '@/lib/data/availability'
import { toImage } from '@/lib/data/media'
import { getDictionary, localeMeta, type Locale } from '@/lib/i18n'
import type { Media, Post, Project } from '@/payload-types'

import { isValidPublicFilename } from './filename'
import {
  documentLanguageLabel,
  documentMonthParts,
  formatDocumentMonth,
  formatFileSize,
} from './format'
import {
  documentLanguages,
  documentTypes,
  isPdfMime,
  type DocumentLanguage,
  type DocumentType,
  type SearchVisibility,
} from './options'

type ProjectAttachment = NonNullable<Project['attachments']>[number]
type PostAttachment = NonNullable<Post['attachments']>[number]
/** Ligne du champ `attachments` (les lignes d’un projet ont en plus `relatedPost`). */
export type AttachmentRow = PostAttachment & { relatedPost?: ProjectAttachment['relatedPost'] }

/**
 * Lignes dont le titre ou la description n’existe pas dans la langue de la page : Payload a
 * renvoyé le texte français (repli). Le texte porte alors `lang="fr"`.
 */
export type UntranslatedRows = { titles: ReadonlySet<string>; descriptions: ReadonlySet<string> }

export type DocumentView = {
  /** Base des identifiants DOM (`aria-describedby`), unique par média sur la page. */
  key: string
  mediaId: number
  /** Adresse publique : `/documents/<nom>.pdf` (jamais l’URL du stockage). */
  url: string
  publicFilename: string
  title: string
  /** Langue du titre s’il vient du français par repli, sinon `null`. */
  titleLang: Locale | null
  description: string | null
  descriptionLang: Locale | null
  documentType: DocumentType
  typeLabel: string
  filesize: number | null
  sizeLabel: string | null
  language: DocumentLanguage
  languageLabel: string
  hreflang: string
  dateLabel: string | null
  /** `AAAA-MM` pour `<time datetime>`. */
  dateISO: string | null
  year: string | null
  /** « Lié à : <article> », seulement vers un article servi dans la langue de la page. */
  related: { label: string; href: string } | null
  relatedPostId: number | null
  projectSlug: string | null
  /** Vignette de la page 1 (image de la médiathèque), sinon couverture CSS. */
  thumbnail: { src: string; width: number; height: number } | null
  searchVisibility: SearchVisibility
}

export type DocumentViewOptions = {
  projectSlug?: string | null
  untranslated?: UntranslatedRows
  /** Article affiché : un lien « Lié à » vers lui-même est retiré. */
  currentPostId?: number | null
}

function isMediaDoc(value: unknown): value is Media {
  return typeof value === 'object' && value !== null && 'id' in value && 'mimeType' in value
}

function relationId(value: unknown): number | null {
  if (typeof value === 'number') return value
  if (typeof value === 'object' && value !== null && 'id' in value) {
    const id = (value as { id: unknown }).id
    return typeof id === 'number' ? id : null
  }
  return null
}

function warn(message: string) {
  console.warn(`[documents] ${message}`)
}

/** Média joint utilisable sur le site : PDF avec un nom public valide. Sinon `null` + avertissement. */
function publicMedia(row: AttachmentRow): (Media & { publicFilename: string }) | null {
  const file = row.file
  if (!isMediaDoc(file)) {
    warn(`pièce jointe « ${row.title} » ignorée : fichier non chargé (${String(file)}).`)
    return null
  }
  if (!isPdfMime(file.mimeType)) {
    warn(`média ${file.id} ignoré : ce n’est pas un PDF (${file.mimeType ?? 'type inconnu'}).`)
    return null
  }
  if (!isValidPublicFilename(file.publicFilename)) {
    warn(`média ${file.id} ignoré : nom public absent ou invalide.`)
    return null
  }
  return file as Media & { publicFilename: string }
}

function relatedLink(
  row: AttachmentRow,
  locale: Locale,
  currentPostId: number | null | undefined,
): { related: DocumentView['related']; relatedPostId: number | null } {
  const relatedPostId = relationId(row.relatedPost)
  const post = row.relatedPost
  if (relatedPostId === null || typeof post !== 'object' || post === null) {
    return { related: null, relatedPostId }
  }
  if (relatedPostId === currentPostId || !availableLocales(post).includes(locale)) {
    return { related: null, relatedPostId }
  }
  return { related: { label: post.title, href: postPath(locale, post.slug) }, relatedPostId }
}

function thumbnailOf(media: Media): DocumentView['thumbnail'] {
  const image = toImage(media.thumbnail)
  if (!image || image.isVideo || !image.mimeType?.startsWith('image/')) return null
  return { src: image.src, width: image.width, height: image.height }
}

/** Pièce jointe → objet prêt à afficher, ou `null` si le média n’est pas publiable. */
export function toDocumentView(
  row: AttachmentRow,
  locale: Locale,
  options: DocumentViewOptions = {},
): DocumentView | null {
  const media = publicMedia(row)
  if (!media) return null
  const t = getDictionary(locale)
  const documentType: DocumentType = (documentTypes as readonly string[]).includes(row.documentType)
    ? row.documentType
    : 'autre'
  const language: DocumentLanguage = (documentLanguages as readonly string[]).includes(row.language)
    ? row.language
    : 'fr'
  const month = documentMonthParts(row.date)
  const rowId = row.id ?? ''
  const fallbackTitle = Boolean(rowId && options.untranslated?.titles.has(rowId))
  const description = row.description?.trim() || null
  const fallbackDescription = Boolean(
    description && rowId && options.untranslated?.descriptions.has(rowId),
  )
  return {
    key: `doc-${media.id}`,
    mediaId: media.id,
    url: `/documents/${media.publicFilename}`,
    publicFilename: media.publicFilename,
    title: row.title,
    titleLang: fallbackTitle && locale !== 'fr' ? 'fr' : null,
    description,
    descriptionLang: fallbackDescription && locale !== 'fr' ? 'fr' : null,
    documentType,
    typeLabel: t.documentTypes[documentType],
    filesize: typeof media.filesize === 'number' ? media.filesize : null,
    sizeLabel: formatFileSize(media.filesize, locale),
    language,
    languageLabel: documentLanguageLabel(language, locale),
    hreflang: localeMeta[language].hreflang,
    dateLabel: formatDocumentMonth(row.date, locale),
    dateISO: month?.month ?? null,
    year: month?.year ?? null,
    ...relatedLink(row, locale, options.currentPostId),
    projectSlug: options.projectSlug ?? null,
    thumbnail: thumbnailOf(media),
    searchVisibility: media.searchVisibility ?? 'index',
  }
}

/** Documents dans la langue de la page d’abord ; l’ordre saisi est gardé sinon (tri stable). */
export function sortByPageLanguage(docs: DocumentView[], locale: Locale): DocumentView[] {
  return docs
    .map((doc, index) => ({ doc, index }))
    .sort(
      (a, b) =>
        Number(a.doc.language !== locale) - Number(b.doc.language !== locale) || a.index - b.index,
    )
    .map(({ doc }) => doc)
}

function viewsOf(
  rows: AttachmentRow[] | null | undefined,
  locale: Locale,
  options: DocumentViewOptions,
): DocumentView[] {
  const seen = new Set<number>()
  const docs: DocumentView[] = []
  for (const row of rows ?? []) {
    const view = toDocumentView(row, locale, options)
    if (!view || seen.has(view.mediaId)) continue
    seen.add(view.mediaId)
    docs.push(view)
  }
  return docs
}

/** Documents de la page projet : ordre du tableau, langue de la page d’abord. */
export function getProjectDocuments(
  project: Pick<Project, 'slug' | 'attachments'>,
  locale: Locale,
  untranslated?: UntranslatedRows,
): DocumentView[] {
  return sortByPageLanguage(
    viewsOf(project.attachments, locale, { projectSlug: project.slug, untranslated }),
    locale,
  )
}

/**
 * Documents d’un article : ses propres pièces jointes, puis celles du projet dont `relatedPost`
 * est cet article. Un même média n’apparaît qu’une fois (l’entrée de l’article gagne).
 */
export function getPostDocuments(
  post: Pick<Post, 'id' | 'attachments'>,
  project: Pick<Project, 'slug' | 'attachments'> | null,
  locale: Locale,
  untranslated?: UntranslatedRows,
): DocumentView[] {
  const options: DocumentViewOptions = {
    projectSlug: project?.slug ?? null,
    untranslated,
    currentPostId: post.id,
  }
  const own = viewsOf(post.attachments, locale, options)
  const linked = viewsOf(
    (project?.attachments ?? []).filter((row) => relationId(row.relatedPost) === post.id),
    locale,
    options,
  )
  const seen = new Set(own.map((doc) => doc.mediaId))
  return sortByPageLanguage([...own, ...linked.filter((doc) => !seen.has(doc.mediaId))], locale)
}

/** Regroupement par année (plus récente d’abord), documents sans date à la fin. */
export function groupByYear(
  docs: DocumentView[],
): Array<{ year: string | null; docs: DocumentView[] }> {
  const groups = new Map<string | null, DocumentView[]>()
  for (const doc of docs) {
    const list = groups.get(doc.year) ?? []
    list.push(doc)
    groups.set(doc.year, list)
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a === null ? 1 : b === null ? -1 : Number(b) - Number(a)))
    .map(([year, list]) => ({ year, docs: list }))
}

/** Seuil de regroupement par année d’une liste de documents. */
export const GROUP_BY_YEAR_ABOVE = 6
