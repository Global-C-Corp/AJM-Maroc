import type { CollectionConfig } from 'payload'

import { activeOrAuthenticated, authenticated } from '@/access'
import { httpsUrlValidator } from '@/fields/url'
import { pressLanguageOptions } from '@/lib/projects/options'
import { cacheTags, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'

export const PressMedia: CollectionConfig = {
  slug: 'press-media',
  labels: { singular: 'Média / presse', plural: 'Presse' },
  defaultSort: 'order',
  admin: {
    group: 'Contenus',
    useAsTitle: 'name',
    defaultColumns: ['name', 'articleTitle', 'publicationDate', 'order', 'active'],
    description: 'Médias qui parlent d’AJM (bandeau « AJM dans la presse »).',
  },
  access: {
    read: activeOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [revalidateCollection([cacheTags.pressMedia, cacheTags.projects])],
    afterDelete: [revalidateCollectionDelete([cacheTags.pressMedia, cacheTags.projects])],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nom du média', required: true },
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Logo' },
    {
      name: 'url',
      type: 'text',
      label: 'URL de l’article ou du média',
      validate: httpsUrlValidator,
    },
    { name: 'articleTitle', type: 'text', label: 'Titre de l’article' },
    {
      type: 'row',
      fields: [
        {
          name: 'publicationDate',
          type: 'date',
          label: 'Date de publication',
          admin: { width: '50%', date: { pickerAppearance: 'dayOnly' } },
        },
        {
          name: 'mediaType',
          type: 'select',
          label: 'Type de média',
          admin: { width: '50%' },
          options: [
            { label: 'Presse écrite', value: 'print' },
            { label: 'Presse en ligne', value: 'online' },
            { label: 'Télévision', value: 'tv' },
            { label: 'Radio', value: 'radio' },
            { label: 'Podcast', value: 'podcast' },
            { label: 'Autre', value: 'other' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'language',
          type: 'select',
          label: 'Langue de l’article',
          options: pressLanguageOptions.map((o) => ({ ...o })),
          admin: { width: '50%' },
        },
        {
          name: 'projects',
          type: 'relationship',
          relationTo: 'projects',
          hasMany: true,
          label: 'Projets concernés',
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'order', type: 'number', label: 'Ordre', defaultValue: 0, admin: { width: '50%' } },
        {
          name: 'active',
          type: 'checkbox',
          label: 'Actif',
          defaultValue: true,
          admin: { width: '50%' },
        },
      ],
    },
  ],
}
