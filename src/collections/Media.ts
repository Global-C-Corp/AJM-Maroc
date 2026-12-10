import { APIError, type CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { translationFields } from '@/fields/translationStatus'
import { cacheTags, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'
import { translationAfterChange, translationBeforeChange } from '@/hooks/translation'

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
]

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
] as const

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Média', plural: 'Médias' },
  admin: {
    group: 'Médias',
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'credit', 'updatedAt'],
  },
  access: {
    read: anyone,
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
    ],
    beforeChange: [translationBeforeChange],
    afterChange: [translationAfterChange, revalidateCollection(mediaTags)],
    afterDelete: [revalidateCollectionDelete(mediaTags)],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Texte alternatif',
      required: true,
      localized: true,
      admin: {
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
    ...translationFields(),
  ],
}
