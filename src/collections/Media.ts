import { APIError, type CollectionConfig, type Field } from 'payload'

import { authenticated, authenticatedField } from '@/access'
import { publicMediaRead } from '@/access/media'
import { translationFields } from '@/fields/translationStatus'
import {
  mediaBeforeDelete,
  pdfBeforeValidate,
  pdfFilenameHistory,
  pdfThumbnailCleanup,
  pdfThumbnailReplaced,
} from '@/hooks/mediaDocuments'
import { cacheTags, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'
import { translationAfterChange, translationBeforeChange } from '@/hooks/translation'
import { isValidPublicFilename } from '@/lib/documents/filename'
import { isPdfMime, PDF_MIME_TYPE, searchVisibilityOptions } from '@/lib/documents/options'

/**
 * Types acceptés.
 * Les SVG sont autorisés pour les logos, mais contrôlés avant enregistrement pour bloquer
 * les constructions exécutables les plus dangereuses.
 */
export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'image/svg+xml',
  'video/mp4',
  'video/webm',
  PDF_MIME_TYPE,
]

/** Types image acceptés comme vignette d’un PDF. */
const IMAGE_MIME_TYPES = ALLOWED_MIME_TYPES.filter((type) => type.startsWith('image/'))

const isPdfData = (data: Partial<{ mimeType?: string | null }> | undefined) =>
  isPdfMime(data?.mimeType)

const unsafeSvgPatterns = [
  /<script(?:\s|>)/i,
  /<foreignObject(?:\s|>)/i,
  /\son[a-z][a-z0-9:_-]*\s*=/i,
  /\bjavascript\s*:/i,
  /<!DOCTYPE/i,
  /<!ENTITY/i,
]

function assertSafeSvg(file: unknown) {
  if (!file || typeof file !== 'object') return
  const upload = file as {
    data?: Uint8Array
    mimeType?: string
    mimetype?: string
  }
  const mimeType = upload.mimeType ?? upload.mimetype
  if (mimeType !== 'image/svg+xml' || !upload.data) return

  const source = Buffer.from(upload.data).toString('utf8')
  if (!/<svg(?:\s|>)/i.test(source) || unsafeSvgPatterns.some((pattern) => pattern.test(source))) {
    throw new APIError(
      'SVG refusé : le fichier contient du contenu actif ou une structure SVG non sûre.',
      400,
    )
  }
}

const mediaTags = [
  cacheTags.media,
  cacheTags.posts,
  cacheTags.projects,
  cacheTags.partners,
  cacheTags.pressMedia,
  cacheTags.siteSettings,
  cacheTags.documents,
] as const

/** Champs propres aux PDF (visibles seulement pour un PDF). */
const pdfFields: Field[] = [
  {
    name: 'publicFilename',
    type: 'text',
    label: 'Nom public',
    unique: true,
    index: true,
    maxLength: 80,
    validate: (value: unknown, { data }: { data: Partial<{ mimeType?: string | null }> }) => {
      if (!isPdfData(data)) return true
      if (!value) return 'Obligatoire pour un PDF.'
      return isValidPublicFilename(value)
        ? true
        : 'Format attendu : ajm-[projet]-[sujet]-[année].pdf (minuscules, chiffres et tirets, 80 caractères max.).'
    },
    admin: {
      condition: isPdfData,
      description: 'Nom dans l’adresse publique. Format : ajm-[projet]-[sujet]-[année].pdf',
      components: {
        afterInput: ['/components/admin/PublicFilenameHint#PublicFilenameHint'],
      },
    },
  },
  {
    name: 'previousPublicFilenames',
    type: 'array',
    label: 'Anciens noms publics',
    labels: { singular: 'Ancien nom', plural: 'Anciens noms' },
    admin: {
      condition: (data) =>
        isPdfData(data) && Array.isArray(data?.previousPublicFilenames)
          ? data.previousPublicFilenames.length > 0
          : false,
      readOnly: true,
      description: 'Rempli automatiquement : chaque ancienne adresse redirige vers la nouvelle.',
    },
    fields: [{ name: 'name', type: 'text', label: 'Nom', required: true }],
  },
  {
    name: 'searchVisibility',
    type: 'select',
    label: 'Moteurs de recherche',
    defaultValue: 'index',
    options: searchVisibilityOptions.map((o) => ({ ...o })),
    admin: {
      condition: isPdfData,
      description: 'Laisser « Indexable » sauf invitation datée ou document sans valeur durable.',
    },
  },
  {
    name: 'canonicalPage',
    type: 'relationship',
    label: 'Page canonique',
    relationTo: ['projects', 'posts'],
    validate: (
      value: unknown,
      { data }: { data: Partial<{ mimeType?: string | null; searchVisibility?: string | null }> },
    ) =>
      isPdfData(data) && data?.searchVisibility === 'canonical-to-page' && !value
        ? 'Choisissez la page que ce PDF reprend mot pour mot.'
        : true,
    admin: {
      condition: (data) => isPdfData(data) && data?.searchVisibility === 'canonical-to-page',
      description: 'Uniquement si le PDF reprend cette page mot pour mot.',
    },
  },
  {
    name: 'thumbnail',
    type: 'upload',
    label: 'Vignette (page 1)',
    relationTo: 'media',
    filterOptions: { mimeType: { in: IMAGE_MIME_TYPES } },
    admin: {
      condition: isPdfData,
      description: 'Générée depuis la page 1 du PDF. Remplaçable par une autre image.',
    },
  },
  {
    name: 'thumbnailGenerator',
    type: 'ui',
    admin: {
      condition: isPdfData,
      components: { Field: '/components/admin/PdfThumbnailField#PdfThumbnailField' },
    },
  },
  {
    name: 'usage',
    type: 'ui',
    label: 'Utilisé dans',
    admin: {
      condition: isPdfData,
      components: {
        Field: '/components/admin/DocumentUsage#DocumentUsage',
        Cell: '/components/admin/DocumentUsage#DocumentUsageCell',
      },
    },
  },
  {
    // Image : id du PDF dont elle est la vignette générée (écrit par le générateur de l’admin).
    // Seule une image marquée ainsi est supprimée avec son PDF ; une image choisie à la main ne
    // l’est jamais. Entier sans clé étrangère : le marqueur survit à la suppression du PDF
    // jusqu’au hook `afterDelete`.
    name: 'generatedFor',
    type: 'number',
    access: { read: authenticatedField },
    admin: { hidden: true },
  },
]

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Média', plural: 'Médias' },
  admin: {
    group: 'Médias',
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'publicFilename', 'mimeType', 'filesize', 'usage'],
  },
  access: {
    read: publicMediaRead,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  upload: {
    mimeTypes: ALLOWED_MIME_TYPES,
    focalPoint: true,
    crop: true,
    adminThumbnail: 'thumbnail',
    imageSizes: [
      { name: 'thumbnail', width: 400 },
      { name: 'card', width: 800 },
      { name: 'large', width: 1600 },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
  },
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        assertSafeSvg(req.file)

        // Nom de fichier : caractères sûrs uniquement.
        if (req.file?.name) {
          req.file.name = req.file.name
            .normalize('NFKD')
            .replace(/[̀-ͯ]/g, '')
            .replace(/[^\w.-]+/g, '-')
            .replace(/-+/g, '-')
            .slice(-120)
        }
        return data
      },
      pdfBeforeValidate,
    ],
    beforeChange: [pdfFilenameHistory, translationBeforeChange],
    afterChange: [translationAfterChange, pdfThumbnailReplaced, revalidateCollection(mediaTags)],
    beforeDelete: [mediaBeforeDelete],
    afterDelete: [pdfThumbnailCleanup, revalidateCollectionDelete(mediaTags)],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Texte alternatif',
      localized: true,
      // Obligatoire pour les images et vidéos ; sans objet pour un PDF (champ masqué).
      validate: (value: unknown, { data }: { data: Partial<{ mimeType?: string | null }> }) => {
        if (!data?.mimeType || isPdfData(data)) return true
        return typeof value === 'string' && value.trim() ? true : 'Ce champ est obligatoire.'
      },
      admin: {
        condition: (data) => !isPdfData(data),
        description:
          'Décrit l’image pour les personnes qui ne la voient pas. Obligatoire. Laisser court et factuel.',
      },
    },
    { name: 'caption', type: 'textarea', label: 'Légende', localized: true },
    {
      name: 'credit',
      type: 'text',
      label: 'Crédit / source',
      admin: { description: 'Photographe, fonds d’archives, ayant droit…' },
    },
    ...pdfFields,
    ...translationFields(),
  ],
}
