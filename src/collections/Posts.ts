import type { CollectionConfig } from 'payload'

import { authenticated, publishedOrAuthenticated } from '@/access'
import { documentsTab } from '@/fields/attachments'
import { richContentEditor } from '@/fields/richContent'
import { slugField } from '@/fields/slug'
import { translationFields } from '@/fields/translationStatus'
import { postProjectIndexAfterChange, postProjectIndexAfterDelete } from '@/hooks/projectIndex'
import { cacheTags, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'
import { translationAfterChange, translationBeforeChange } from '@/hooks/translation'
import { EXCERPT_CHARS } from '@/lib/projects/options'

/** Types d’action. TODO(AJM): valider la liste. */
export const actionTypeOptions = [
  { label: 'Événement', value: 'event' },
  { label: 'Conférence', value: 'conference' },
  { label: 'Voyage d’étude', value: 'study-trip' },
  { label: 'Exposition', value: 'exhibition' },
  { label: 'Spectacle', value: 'show' },
  { label: 'Publication', value: 'publication' },
  { label: 'Annonce', value: 'announcement' },
  { label: 'Autre', value: 'other' },
] as const

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Publication', plural: 'Publications' },
  defaultSort: '-publishedAt',
  admin: {
    group: 'Contenus',
    useAsTitle: 'title',
    defaultColumns: ['title', 'project', 'status', 'publishedAt'],
    listSearchableFields: ['title', 'slug', 'location'],
    description:
      'Actualités, événements et actions. Saisir en français : EN / AR / HE sont traduits automatiquement.',
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  versions: { maxPerDoc: 25 },
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data.status === 'published' && !data.publishedAt)
          data.publishedAt = new Date().toISOString()
        return data
      },
      translationBeforeChange,
    ],
    afterChange: [
      translationAfterChange,
      postProjectIndexAfterChange,
      revalidateCollection([cacheTags.posts, cacheTags.projects, cacheTags.documents]),
    ],
    afterDelete: [
      postProjectIndexAfterDelete,
      revalidateCollectionDelete([cacheTags.posts, cacheTags.projects, cacheTags.documents]),
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contenu',
          fields: [
            { name: 'title', type: 'text', label: 'Titre', required: true, localized: true },
            {
              name: 'excerpt',
              type: 'textarea',
              label: 'Chapeau / extrait',
              localized: true,
              maxLength: 400,
              admin: {
                description: `Résumé autonome, cible ${EXCERPT_CHARS.min}–${EXCERPT_CHARS.max} caractères. Utilisé dans les cartes et le SEO.`,
                components: {
                  afterInput: [
                    {
                      path: '/components/admin/LengthHint#LengthHint',
                      clientProps: {
                        unit: 'chars',
                        min: EXCERPT_CHARS.min,
                        max: EXCERPT_CHARS.max,
                      },
                    },
                  ],
                },
              },
            },
            {
              name: 'featuredMedia',
              type: 'upload',
              relationTo: 'media',
              label: 'Image principale',
            },
            {
              name: 'richContent',
              type: 'richText',
              label: 'Contenu',
              localized: true,
              editor: richContentEditor,
            },
            {
              name: 'gallery',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              label: 'Galerie',
              admin: { description: 'Images affichées en fin d’article (lightbox accessible).' },
            },
          ],
        },
        { label: 'Documents', fields: documentsTab() },
        {
          label: 'Classement',
          fields: [
            {
              name: 'project',
              type: 'relationship',
              relationTo: 'projects',
              label: 'Projet',
              index: true,
              required: true,
              admin: {
                description:
                  'Obligatoire : la publication remonte vers la page de son projet (fil d’Ariane, données structurées).',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'actionType',
                  type: 'select',
                  label: 'Type d’action',
                  options: actionTypeOptions.map((o) => ({ ...o })),
                  admin: { width: '50%' },
                },
                {
                  name: 'location',
                  type: 'text',
                  label: 'Lieu',
                  localized: true,
                  admin: {
                    width: '50%',
                    description: 'Ex. « Rabat », « Essaouira, Bayt Dakira ».',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'eventStart',
                  type: 'date',
                  label: 'Début de l’événement',
                  admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' } },
                },
                {
                  name: 'eventEnd',
                  type: 'date',
                  label: 'Fin de l’événement',
                  admin: { width: '50%', date: { pickerAppearance: 'dayAndTime' } },
                  validate: (
                    value: unknown,
                    { siblingData }: { siblingData: Record<string, unknown> },
                  ) => {
                    if (!value || !siblingData?.eventStart) return true
                    return new Date(value as string) >= new Date(siblingData.eventStart as string)
                      ? true
                      : 'La fin doit être postérieure au début.'
                  },
                },
              ],
            },
            {
              name: 'isEvent',
              type: 'checkbox',
              label: 'Événement ouvert au public (lieu physique et dates)',
              defaultValue: false,
              admin: {
                description:
                  'Coché + dates + lieu : la page porte aussi les données structurées « Event ».',
              },
            },
            {
              type: 'row',
              admin: { condition: (data) => Boolean(data?.isEvent) },
              fields: [
                {
                  name: 'eventCity',
                  type: 'text',
                  label: 'Ville',
                  admin: { width: '40%' },
                },
                {
                  name: 'eventCountry',
                  type: 'text',
                  label: 'Pays (code ISO)',
                  defaultValue: 'MA',
                  maxLength: 2,
                  admin: { width: '20%' },
                },
                {
                  name: 'eventPublicAccess',
                  type: 'checkbox',
                  label: 'Accès public',
                  defaultValue: true,
                  admin: { width: '40%' },
                },
              ],
            },
            {
              name: 'relatedPosts',
              type: 'relationship',
              relationTo: 'posts',
              hasMany: true,
              label: 'Publications liées',
              filterOptions: ({ id }) => ({ id: { not_equals: id } }),
            },
          ],
        },
        {
          label: 'Attribution',
          fields: [
            {
              name: 'publisher',
              type: 'text',
              label: 'Éditeur',
              admin: { description: 'Vide = éditeur par défaut (Réglages du site).' },
            },
            { name: 'author', type: 'text', label: 'Auteur (texte)' },
            {
              name: 'authorUser',
              type: 'relationship',
              relationTo: 'users',
              label: 'Auteur (compte nommé)',
              admin: {
                description:
                  'Optionnel. Prioritaire sur le texte : nom et fonction publics de l’auteur (données structurées Person).',
              },
            },
            {
              name: 'contributors',
              type: 'array',
              label: 'Contributeurs',
              labels: { singular: 'Contributeur', plural: 'Contributeurs' },
              fields: [
                { name: 'name', type: 'text', label: 'Nom', required: true },
                { name: 'role', type: 'text', label: 'Rôle', localized: true },
              ],
            },
            {
              name: 'partners',
              type: 'relationship',
              relationTo: 'partners',
              hasMany: true,
              label: 'Partenaires associés',
            },
            {
              name: 'credits',
              type: 'textarea',
              label: 'Crédits (photos, sources…)',
              localized: true,
            },
          ],
        },
        {
          label: 'SEO & partage',
          fields: [
            {
              name: 'seo',
              type: 'group',
              label: 'SEO',
              fields: [
                {
                  name: 'metaTitle',
                  type: 'text',
                  label: 'Meta title',
                  localized: true,
                  maxLength: 70,
                  admin: { description: 'Vide = titre de la publication.' },
                },
                {
                  name: 'metaDescription',
                  type: 'textarea',
                  label: 'Meta description',
                  localized: true,
                  maxLength: 170,
                  admin: { description: 'Vide = chapeau.' },
                },
                {
                  name: 'noIndex',
                  type: 'checkbox',
                  label: 'Ne pas indexer (noindex)',
                  defaultValue: false,
                },
              ],
            },
            {
              name: 'openGraph',
              type: 'group',
              label: 'Open Graph',
              fields: [
                {
                  name: 'ogTitle',
                  type: 'text',
                  label: 'Titre de partage',
                  localized: true,
                  admin: { description: 'Vide = meta title, puis titre.' },
                },
                {
                  name: 'ogDescription',
                  type: 'textarea',
                  label: 'Description de partage',
                  localized: true,
                  admin: { description: 'Vide = meta description, puis chapeau.' },
                },
                {
                  name: 'ogImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Image de partage (1200 × 630)',
                  admin: { description: 'Vide = image principale, puis image par défaut du site.' },
                },
              ],
            },
          ],
        },
      ],
    },
    slugField('title'),
    {
      name: 'status',
      type: 'select',
      label: 'Statut',
      required: true,
      defaultValue: 'draft',
      index: true,
      options: [
        { label: 'Brouillon', value: 'draft' },
        { label: 'Publié', value: 'published' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Date de publication',
      index: true,
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
    ...translationFields({ review: true }),
  ],
}
