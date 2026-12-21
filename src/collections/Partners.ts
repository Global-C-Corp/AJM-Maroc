import type { CollectionConfig } from 'payload'

import { activeOrAuthenticated, authenticated } from '@/access'
import { httpsUrlValidator } from '@/fields/url'
import { partnerCategoryOptions } from '@/lib/partners'
import { cacheTags, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'

export const Partners: CollectionConfig = {
  slug: 'partners',
  labels: { singular: 'Partenaire', plural: 'Partenaires' },
  defaultSort: 'order',
  admin: {
    group: 'Contenus',
    useAsTitle: 'name',
    defaultColumns: ['name', 'url', 'order', 'active'],
    description: 'Institutions et organisations partenaires (distinctes des médias / presse).',
  },
  access: {
    read: activeOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [revalidateCollection([cacheTags.partners, cacheTags.posts, cacheTags.projects])],
    afterDelete: [
      revalidateCollectionDelete([cacheTags.partners, cacheTags.posts, cacheTags.projects]),
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Nom',
      required: true,
      localized: true,
      admin: { description: 'Nom affiché ; saisir l’orthographe officielle dans chaque langue.' },
    },
    {
      name: 'category',
      type: 'select',
      label: 'Catégorie',
      admin: { description: 'Regroupement de la section « Partenaires » de la page d’accueil.' },
      options: partnerCategoryOptions.map((o) => ({ ...o })),
    },
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Logo' },
    { name: 'url', type: 'text', label: 'Site web', validate: httpsUrlValidator },
    {
      name: 'projects',
      type: 'relationship',
      relationTo: 'projects',
      hasMany: true,
      label: 'Projets associés',
      admin: { description: 'Le rôle et la période se saisissent sur la fiche du projet.' },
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
