import type { CollectionConfig, Field } from 'payload'

import { activeOrAuthenticated, authenticated, authenticatedField, isAdminUser } from '@/access'
import { documentsTab } from '@/fields/attachments'
import { richContentEditor } from '@/fields/richContent'
import { slugField } from '@/fields/slug'
import { reviewFields, translationFields } from '@/fields/translationStatus'
import { httpsUrlValidator, sourceUrlValidator } from '@/fields/url'
import {
  editorialChecksBeforeChange,
  projectBodyValidate,
  projectIndexAfterChange,
  projectIndexBeforeChange,
} from '@/hooks/projectIndex'
import { cacheTags, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'
import { translationAfterChange, translationBeforeChange } from '@/hooks/translation'
import {
  courseModeOptions,
  datePrecisionOptions,
  DEFINITION_WORDS,
  indexOverrideOptions,
  indexStatusOptions,
  META_DESCRIPTION_MAX,
  META_TITLE_MAX,
  projectSchemaTypeOptions,
  sourceTypeOptions,
} from '@/lib/projects/options'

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

const lengthHint = (unit: 'words' | 'chars', min: number | null, max: number) => ({
  path: '/components/admin/LengthHint#LengthHint',
  clientProps: { unit, min, max },
})

const sourceUrl = (required: boolean) => (value: unknown) => sourceUrlValidator(value, { required })

const identityTab: Field[] = [
  { name: 'name', type: 'text', label: 'Nom', required: true, localized: true },
  {
    name: 'definition',
    type: 'textarea',
    label: 'Définition (réponse directe)',
    localized: true,
    admin: {
      description: `Phrase autonome de ${DEFINITION_WORDS.min} à ${DEFINITION_WORDS.max} mots : nomme « l’Association Les Amis du Judaïsme Marocain (AJM) », dit ce qu’est le projet, qui le porte, ce qu’il fait. Faits vérifiables uniquement, aucun texte promotionnel.`,
      components: { afterInput: [lengthHint('words', DEFINITION_WORDS.min, DEFINITION_WORDS.max)] },
    },
  },
  {
    type: 'row',
    fields: [
      {
        name: 'schemaType',
        type: 'select',
        label: 'Famille (données structurées)',
        required: true,
        defaultValue: 'Project',
        options: projectSchemaTypeOptions.map((o) => ({ ...o })),
        admin: { width: '50%' },
      },
      {
        name: 'familyLabel',
        type: 'text',
        label: 'Libellé de famille',
        localized: true,
        admin: {
          width: '50%',
          description:
            'Optionnel. Vide = déduit de la famille (« Programme », « Série d’événements », « Cours », « Publications »).',
        },
      },
    ],
  },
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
    label: 'Description courte (cartes)',
    localized: true,
    required: true,
    admin: { description: 'Texte institutionnel des cartes projet (09_CONTENT).' },
  },
  {
    name: 'logo',
    type: 'upload',
    relationTo: 'media',
    label: 'Logo',
    admin: { description: 'TODO(AJM) : logos définitifs des projets.' },
  },
  { name: 'icon', type: 'select', label: 'Icône (si pas de logo)', options: projectIconOptions },
  {
    name: 'image',
    type: 'upload',
    relationTo: 'media',
    label: 'Image du projet',
    admin: {
      description:
        'Optionnel. Grande image sous le bandeau de la page projet ; légende et crédit viennent du média. Vide = aucune image.',
    },
  },
]

const factsTab: Field[] = [
  {
    name: 'facts',
    type: 'group',
    label: 'Fiche du projet',
    admin: { description: 'Chaque information doit pouvoir être sourcée. Vide = non affiché.' },
    fields: [
      {
        name: 'since',
        type: 'date',
        label: 'Début du projet (mois)',
        admin: { date: { pickerAppearance: 'monthOnly', displayFormat: 'MM/yyyy' } },
      },
      {
        name: 'places',
        type: 'array',
        label: 'Lieux',
        labels: { singular: 'Lieu', plural: 'Lieux' },
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'name',
                type: 'text',
                label: 'Nom du lieu',
                required: true,
                localized: true,
                admin: { width: '40%' },
              },
              {
                name: 'city',
                type: 'text',
                label: 'Ville',
                localized: true,
                admin: { width: '35%' },
              },
              {
                name: 'country',
                type: 'text',
                label: 'Pays (code ISO)',
                defaultValue: 'MA',
                maxLength: 2,
                admin: { width: '25%' },
              },
            ],
          },
        ],
      },
      {
        name: 'frequency',
        type: 'text',
        label: 'Format / fréquence',
        localized: true,
        admin: { description: 'Ex. « 3 jours, ouverts au public ».' },
      },
      { name: 'audience', type: 'text', label: 'Public', localized: true },
      {
        name: 'programme',
        type: 'text',
        label: 'Programme type',
        localized: true,
        admin: { description: 'Ex. « Conférences, visites guidées, projections… ».' },
      },
      {
        name: 'nextDate',
        type: 'group',
        label: 'Prochaine édition',
        admin: { description: 'Vide = « À annoncer ».' },
        fields: [
          {
            type: 'row',
            fields: [
              { name: 'start', type: 'date', label: 'Début', admin: { width: '33%' } },
              { name: 'end', type: 'date', label: 'Fin', admin: { width: '33%' } },
              {
                name: 'city',
                type: 'text',
                label: 'Ville',
                localized: true,
                admin: { width: '34%' },
              },
            ],
          },
          {
            name: 'announcementUrl',
            type: 'text',
            label: 'Annonce (URL)',
            validate: sourceUrl(false),
          },
        ],
      },
    ],
  },
  {
    name: 'courseDetails',
    type: 'group',
    label: 'Cours',
    admin: { condition: (data) => data?.schemaType === 'Course' },
    fields: [
      { name: 'level', type: 'text', label: 'Niveau', localized: true },
      { name: 'schedule', type: 'text', label: 'Horaires', localized: true },
      { name: 'place', type: 'text', label: 'Lieu' },
      {
        name: 'mode',
        type: 'select',
        label: 'Modalité',
        options: courseModeOptions.map((o) => ({ ...o })),
      },
      {
        name: 'enrollmentUrl',
        type: 'text',
        label: 'Inscription (URL)',
        validate: httpsUrlValidator,
      },
    ],
  },
  {
    name: 'hasPublications',
    type: 'checkbox',
    label: 'Le projet publie des ouvrages (Édition)',
    defaultValue: false,
  },
  {
    name: 'publications',
    type: 'array',
    label: 'Publications',
    labels: { singular: 'Publication', plural: 'Publications' },
    admin: { condition: (data) => Boolean(data?.hasPublications) },
    fields: [
      { name: 'title', type: 'text', label: 'Titre', required: true, localized: true },
      {
        type: 'row',
        fields: [
          { name: 'isbn', type: 'text', label: 'ISBN', admin: { width: '33%' } },
          {
            name: 'datePublished',
            type: 'date',
            label: 'Date de parution',
            admin: { width: '33%' },
          },
          {
            name: 'url',
            type: 'text',
            label: 'URL',
            validate: sourceUrl(false),
            admin: { width: '34%' },
          },
        ],
      },
    ],
  },
]

const evidenceTab: Field[] = [
  {
    name: 'milestones',
    type: 'array',
    label: 'Étapes (éditions, actions datées)',
    labels: { singular: 'Étape', plural: 'Étapes' },
    admin: { description: 'Chaque étape renvoie à son article ou à une source.' },
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'date', type: 'date', label: 'Date', required: true, admin: { width: '22%' } },
          {
            name: 'datePrecision',
            type: 'select',
            label: 'Précision',
            defaultValue: 'day',
            options: datePrecisionOptions.map((o) => ({ ...o })),
            admin: {
              width: '18%',
              description: 'Mois ou année seulement : saisir le 1er du mois (ou le 1er janvier).',
            },
          },
          { name: 'endDate', type: 'date', label: 'Fin', admin: { width: '22%' } },
          {
            name: 'place',
            type: 'text',
            label: 'Lieu',
            localized: true,
            admin: { width: '38%' },
          },
        ],
      },
      { name: 'title', type: 'text', label: 'Titre', required: true, localized: true },
      { name: 'summary', type: 'text', label: 'Résumé', localized: true },
      {
        type: 'row',
        fields: [
          {
            name: 'post',
            type: 'relationship',
            relationTo: 'posts',
            label: 'Article',
            admin: { width: '50%' },
          },
          {
            name: 'sourceUrl',
            type: 'text',
            label: 'Source (si pas d’article)',
            validate: sourceUrl(false),
            admin: { width: '50%' },
          },
        ],
      },
    ],
  },
  {
    name: 'keyFigures',
    type: 'array',
    label: 'Chiffres clés',
    labels: { singular: 'Chiffre', plural: 'Chiffres' },
    admin: { description: 'Un chiffre sans source complète (URL, nom, date) est refusé.' },
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'value', type: 'text', label: 'Valeur', required: true, admin: { width: '25%' } },
          {
            name: 'label',
            type: 'text',
            label: 'Libellé',
            required: true,
            localized: true,
            admin: { width: '75%' },
          },
        ],
      },
      {
        type: 'row',
        fields: [
          {
            name: 'sourceName',
            type: 'text',
            label: 'Source (nom)',
            required: true,
            admin: { width: '50%' },
          },
          {
            name: 'sourceUrl',
            type: 'text',
            label: 'Source (URL)',
            required: true,
            validate: sourceUrl(true),
            admin: { width: '50%' },
          },
        ],
      },
      {
        type: 'row',
        fields: [
          {
            name: 'sourceDate',
            type: 'date',
            label: 'Date de la source',
            required: true,
            admin: { width: '50%' },
          },
          { name: 'verifiedAt', type: 'date', label: 'Vérifié le', admin: { width: '50%' } },
        ],
      },
    ],
  },
  {
    name: 'sources',
    type: 'array',
    label: 'Sources et références',
    labels: { singular: 'Source', plural: 'Sources' },
    fields: [
      { name: 'title', type: 'text', label: 'Titre', required: true, localized: true },
      {
        type: 'row',
        fields: [
          { name: 'publisher', type: 'text', label: 'Éditeur / média', admin: { width: '50%' } },
          {
            name: 'sourceType',
            type: 'select',
            label: 'Type',
            required: true,
            options: sourceTypeOptions.map((o) => ({ ...o })),
            admin: { width: '50%' },
          },
        ],
      },
      {
        type: 'row',
        fields: [
          {
            name: 'url',
            type: 'text',
            label: 'URL',
            required: true,
            validate: sourceUrl(true),
            admin: { width: '50%' },
          },
          { name: 'publishedAt', type: 'date', label: 'Publié le', admin: { width: '50%' } },
        ],
      },
    ],
  },
]

const relationsTab: Field[] = [
  {
    name: 'partners',
    type: 'array',
    label: 'Partenaires du projet',
    labels: { singular: 'Partenaire', plural: 'Partenaires' },
    admin: { description: 'Rôle et période sourcés (article, communiqué…).' },
    fields: [
      {
        name: 'partner',
        type: 'relationship',
        relationTo: 'partners',
        label: 'Partenaire',
        required: true,
      },
      {
        type: 'row',
        fields: [
          { name: 'role', type: 'text', label: 'Rôle', localized: true, admin: { width: '60%' } },
          {
            name: 'period',
            type: 'text',
            label: 'Période',
            localized: true,
            admin: { width: '40%', description: 'Ex. « 2022, 2023 ».' },
          },
        ],
      },
    ],
  },
  {
    name: 'relatedProjects',
    type: 'relationship',
    relationTo: 'projects',
    hasMany: true,
    maxRows: 2,
    label: 'Projets voisins (2 au plus)',
    filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
  },
  {
    name: 'responsible',
    type: 'relationship',
    relationTo: 'users',
    label: 'Responsable de la page',
  },
]

const seoTab: Field[] = [
  {
    name: 'seo',
    type: 'group',
    label: 'SEO',
    admin: {
      description:
        'Écrits pour le clic, sur le même fait que la définition. Vides = titre et description déduits.',
    },
    fields: [
      {
        name: 'metaTitle',
        type: 'text',
        label: 'Meta title',
        localized: true,
        maxLength: META_TITLE_MAX,
        admin: { components: { afterInput: [lengthHint('chars', null, META_TITLE_MAX)] } },
      },
      {
        name: 'metaDescription',
        type: 'textarea',
        label: 'Meta description',
        localized: true,
        maxLength: META_DESCRIPTION_MAX,
        admin: { components: { afterInput: [lengthHint('chars', null, META_DESCRIPTION_MAX)] } },
      },
      {
        name: 'ogImage',
        type: 'upload',
        relationTo: 'media',
        label: 'Image de partage (1200 × 630)',
      },
    ],
  },
]

const validationTab: Field[] = [
  {
    name: 'editorialChecks',
    access: { read: authenticatedField },
    type: 'group',
    label: 'Validation éditoriale AJM',
    fields: [
      {
        name: 'originalValueConfirmed',
        type: 'checkbox',
        label:
          'Cette page contient l’histoire, les activités ou les preuves propres à AJM (à cocher par AJM)',
        defaultValue: false,
      },
      {
        type: 'row',
        fields: [
          {
            name: 'confirmedBy',
            type: 'relationship',
            relationTo: 'users',
            label: 'Confirmé par',
            admin: { readOnly: true, width: '50%' },
          },
          {
            name: 'confirmedAt',
            type: 'date',
            label: 'Confirmé le',
            admin: { readOnly: true, width: '50%' },
          },
        ],
      },
    ],
  },
  {
    name: 'review',
    access: { read: authenticatedField },
    type: 'group',
    label: 'Relecture de cette langue',
    localized: true,
    admin: {
      description:
        'Par langue. Sans relecture, la langue n’est ni indexée, ni au sitemap, ni en hreflang. Une nouvelle traduction automatique efface la relecture.',
    },
    fields: reviewFields(),
  },
  {
    name: 'indexOverride',
    access: { read: authenticatedField },
    type: 'select',
    label: 'Forçage de l’indexation',
    defaultValue: 'auto',
    required: true,
    options: indexOverrideOptions.map((o) => ({ ...o })),
    validate: (
      value: unknown,
      {
        req,
        siblingData,
        previousValue,
      }: { req: { user?: unknown }; siblingData: Record<string, unknown>; previousValue?: unknown },
    ) => {
      if (value !== 'force-index') return true
      if (previousValue !== 'force-index' && !isAdminUser(req.user))
        return 'Seul un administrateur peut forcer l’indexation.'
      return typeof siblingData?.overrideReason === 'string' && siblingData.overrideReason.trim()
        ? true
        : 'Motif obligatoire pour forcer l’indexation.'
    },
  },
  {
    name: 'overrideReason',
    access: { read: authenticatedField },
    type: 'textarea',
    label: 'Motif du forçage',
    admin: {
      condition: (_data, sibling) => sibling?.indexOverride && sibling.indexOverride !== 'auto',
    },
  },
]

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Projet', plural: 'Projets' },
  defaultSort: 'order',
  admin: {
    group: 'Contenus',
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'schemaType', 'indexStatus', 'active'],
    description:
      'Les 11 projets officiels : une page pivot par projet (/projets/<slug>/). L’indexation suit la grille de complétude (barre latérale).',
  },
  access: {
    read: activeOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    beforeValidate: [projectBodyValidate],
    beforeChange: [editorialChecksBeforeChange, translationBeforeChange, projectIndexBeforeChange],
    afterChange: [
      translationAfterChange,
      projectIndexAfterChange,
      revalidateCollection([cacheTags.projects, cacheTags.posts, cacheTags.documents]),
    ],
    afterDelete: [
      revalidateCollectionDelete([cacheTags.projects, cacheTags.posts, cacheTags.documents]),
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        { label: 'Identité', fields: identityTab },
        { label: 'Faits', fields: factsTab },
        {
          label: 'Contenu',
          fields: [
            {
              name: 'body',
              type: 'richText',
              label: 'Contenu de la page',
              localized: true,
              editor: richContentEditor,
              admin: {
                description:
                  'Sections introduites par des intertitres H2 (au moins un). Prose normale, aucun découpage artificiel.',
              },
            },
          ],
        },
        { label: 'Documents', fields: documentsTab({ linkPost: true }) },
        { label: 'Preuves', fields: evidenceTab },
        { label: 'Relations', fields: relationsTab },
        { label: 'SEO', fields: seoTab },
        { label: 'Validation', fields: validationTab },
      ],
    },
    slugField('name'),
    {
      type: 'row',
      admin: { position: 'sidebar' },
      fields: [
        { name: 'order', type: 'number', label: 'Ordre', defaultValue: 0, admin: { width: '50%' } },
        {
          name: 'active',
          type: 'checkbox',
          label: 'Publié',
          defaultValue: true,
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'indexStatus',
      type: 'select',
      label: 'Indexation (calculée)',
      localized: true,
      defaultValue: 'noindex',
      options: indexStatusOptions.map((o) => ({ ...o })),
      // Formulaire : checklist des 5 critères à la place du sélecteur ; liste : colonne standard.
      admin: {
        position: 'sidebar',
        readOnly: true,
        components: { Field: '/components/admin/IndexChecklist#IndexChecklist' },
      },
    },
    {
      name: 'indexMissing',
      access: { read: authenticatedField },
      type: 'json',
      label: 'Critères manquants',
      localized: true,
      admin: { hidden: true, readOnly: true },
    },
    ...translationFields({ privateRead: true }),
  ],
}
