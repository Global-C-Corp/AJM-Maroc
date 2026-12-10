import type { CollectionConfig } from 'payload'

import { activeOrAuthenticated, authenticated } from '@/access'
import { slugField } from '@/fields/slug'
import { translationFields } from '@/fields/translationStatus'
import { cacheTags, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'
import { translationAfterChange, translationBeforeChange } from '@/hooks/translation'

/** Icônes Streamline Flex Color proposées en l’absence de logo définitif. */
export const projectIconOptions = [
  { label: 'Passeport (voyages d’étude)', value: 'passport-globe' },
  { label: 'Mégaphone (information)', value: 'megaphone-1' },
  { label: 'Billets (journées culturelles)', value: 'tickets' },
  { label: 'Outils (réhabilitation)', value: 'screwdriver-wrench' },
  { label: 'Calendrier (fêtes)', value: 'calendar-mark' },
  { label: 'Avion (voyages d’étude)', value: 'airport-plane' },
  { label: 'Présentation', value: 'presentation' },
  { label: 'Musique', value: 'music-note-circle' },
  { label: 'Terre / international', value: 'earth-1' },
  { label: 'Diplôme / académique', value: 'graduation-cap' },
  { label: 'École', value: 'school' },
  { label: 'Livre / édition', value: 'book-reading' },
  { label: 'Patrimoine bâti', value: 'watchtower-castle' },
  { label: 'Masques de théâtre', value: 'theater-mask' },
  { label: 'Dictionnaire / langue', value: 'dictionary-language-book' },
  { label: 'Fête', value: 'party-popper' },
  { label: 'Groupe', value: 'user-collaborate-group' },
  { label: 'Film', value: 'film' },
]

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Projet', plural: 'Projets' },
  defaultSort: 'order',
  admin: {
    group: 'Contenus',
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'order', 'active'],
    description: 'Les 11 projets officiels. Servent de taxonomie et de filtre des actualités.',
  },
  access: {
    read: activeOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    beforeChange: [translationBeforeChange],
    afterChange: [
      translationAfterChange,
      revalidateCollection([cacheTags.projects, cacheTags.posts]),
    ],
    afterDelete: [revalidateCollectionDelete([cacheTags.projects, cacheTags.posts])],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nom', required: true, localized: true },
    slugField('name'),
    {
      name: 'shortName',
      type: 'text',
      label: 'Nom court (filtre des actualités)',
      maxLength: 24,
      admin: {
        description: 'Optionnel. Sigle affiché dans le filtre des actualités (ex. « MADEM »).',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Description courte',
      localized: true,
      required: true,
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      label: 'Logo',
      admin: { description: 'TODO(AJM) : logos définitifs des projets.' },
    },
    {
      name: 'icon',
      type: 'select',
      label: 'Icône (si pas de logo)',
      options: projectIconOptions,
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
    ...translationFields(),
  ],
}
