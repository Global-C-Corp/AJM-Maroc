import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { translationFields } from '@/fields/translationStatus'
import { cacheTags, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'
import { translationAfterChange, translationBeforeChange } from '@/hooks/translation'

/** Types acceptés. SVG exclu volontairement (risque XSS) — fournir les logos en PNG/WebP. */
export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'video/mp4',
  'video/webm',
]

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
