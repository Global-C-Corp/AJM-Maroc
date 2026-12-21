import type { Block } from 'payload'

import { embedProviders, resolveEmbed, videoProviders } from '@/lib/embeds'

export const GalleryBlock: Block = {
  slug: 'gallery',
  interfaceName: 'GalleryBlock',
  labels: { singular: 'Galerie', plural: 'Galeries' },
  fields: [
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      required: true,
      minRows: 1,
      label: 'Images',
    },
    { name: 'caption', type: 'text', label: 'Légende de la galerie' },
  ],
}

export const VideoBlock: Block = {
  slug: 'video',
  interfaceName: 'VideoBlock',
  labels: { singular: 'Vidéo', plural: 'Vidéos' },
  fields: [
    {
      name: 'source',
      type: 'radio',
      defaultValue: 'url',
      options: [
        { label: 'YouTube / Vimeo', value: 'url' },
        { label: 'Fichier vidéo (médiathèque)', value: 'file' },
      ],
    },
    {
      name: 'url',
      type: 'text',
      label: 'URL YouTube ou Vimeo',
      admin: { condition: (_d, sibling) => sibling?.source !== 'file' },
      validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
        siblingData?.source === 'file' || resolveEmbed(value, videoProviders)
          ? true
          : 'URL YouTube ou Vimeo valide requise (https).',
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'media',
      label: 'Fichier vidéo',
      admin: { condition: (_d, sibling) => sibling?.source === 'file' },
    },
    { name: 'title', type: 'text', label: 'Titre (accessibilité)', required: true },
    { name: 'caption', type: 'text', label: 'Légende' },
  ],
}

export const EmbedBlock: Block = {
  slug: 'embed',
  interfaceName: 'EmbedBlock',
  labels: { singular: 'Contenu intégré', plural: 'Contenus intégrés' },
  fields: [
    {
      name: 'url',
      type: 'text',
      required: true,
      label: 'URL',
      admin: {
        description: `Fournisseurs acceptés : ${embedProviders.map((p) => p.name).join(', ')}. Aucun code HTML.`,
      },
      validate: (value: unknown) =>
        resolveEmbed(value) ? true : 'URL non prise en charge (https et fournisseur autorisé).',
    },
    { name: 'title', type: 'text', label: 'Titre (accessibilité)', required: true },
    {
      name: 'aspectRatio',
      type: 'select',
      defaultValue: '16/9',
      options: [
        { label: '16:9', value: '16/9' },
        { label: '4:3', value: '4/3' },
        { label: '1:1', value: '1/1' },
        { label: 'Audio (bandeau)', value: 'audio' },
        { label: 'Publication (portrait, ex. Facebook)', value: 'portrait' },
      ],
    },
    { name: 'caption', type: 'text', label: 'Légende' },
  ],
}

/** Programme horaire d’un événement (maquette « article ») : une ligne par créneau. */
export const ProgrammeBlock: Block = {
  slug: 'programme',
  interfaceName: 'ProgrammeBlock',
  labels: { singular: 'Programme', plural: 'Programmes' },
  fields: [
    {
      name: 'items',
      type: 'array',
      label: 'Créneaux',
      labels: { singular: 'Créneau', plural: 'Créneaux' },
      required: true,
      minRows: 1,
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'time',
              type: 'text',
              label: 'Horaire',
              required: true,
              admin: { width: '30%', placeholder: '15h30 – 16h00' },
            },
            {
              name: 'text',
              type: 'textarea',
              label: 'Description',
              required: true,
              admin: { width: '70%' },
            },
          ],
        },
      ],
    },
  ],
}

export const richContentBlocks = [GalleryBlock, VideoBlock, EmbedBlock, ProgrammeBlock]
