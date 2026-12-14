import type { ArrayField, Field, RelationshipField, UIField } from 'payload'
import { array, relationship } from 'payload/shared'

import {
  documentLanguageOptions,
  documentTypeOptions,
  MAX_ATTACHMENTS,
  PDF_MIME_TYPE,
} from '@/lib/documents/options'
import { relationId } from '@/lib/projects/view'

type Row = { file?: number | { id: number } | null }

/** Identifiants de média présents plusieurs fois dans le tableau. */
export function duplicateFiles(rows: unknown): number[] {
  if (!Array.isArray(rows)) return []
  const seen = new Set<number>()
  const duplicates = new Set<number>()
  for (const row of rows as Row[]) {
    const id = relationId(row?.file ?? null)
    if (id === null) continue
    if (seen.has(id)) duplicates.add(id)
    seen.add(id)
  }
  return [...duplicates]
}

/** En tête de l’onglet « Documents » : règles éditoriales (5 points, statiques). */
export const attachmentsGuide: UIField = {
  name: 'attachmentsGuide',
  type: 'ui',
  admin: { components: { Field: '/components/admin/AttachmentsGuide#AttachmentsGuide' } },
}

/**
 * Documents PDF joints (brochures, programmes, rapports…), partagés par `Projects` et `Posts`.
 * Le tableau n’est pas localisé : mêmes fichiers dans toutes les langues, chacun avec sa langue.
 * `linkPost` : côté projet, chaque document peut renvoyer à l’article de son édition.
 */
export const attachments = ({ linkPost = false }: { linkPost?: boolean } = {}): ArrayField => {
  const maxRows = linkPost ? MAX_ATTACHMENTS.projects : MAX_ATTACHMENTS.posts
  const fields: Field[] = [
    {
      name: 'file',
      type: 'upload',
      label: 'Fichier PDF',
      relationTo: 'media',
      required: true,
      // Validé aussi côté serveur : le validateur par défaut applique `filterOptions`.
      filterOptions: { mimeType: { equals: PDF_MIME_TYPE } },
      admin: {
        // Toujours affiché. Une `condition` retire le NOT NULL de la colonne (adaptateur
        // Postgres) sans retirer la validation « requis » : la clé étrangère `ON DELETE SET NULL`
        // peut alors s’appliquer aux anciennes versions d’un article quand le PDF, déjà retiré
        // de toutes les pages, est supprimé de la médiathèque. Sans cela, la suppression échoue
        // (`_posts_v_version_attachments.file_id` NOT NULL).
        condition: () => true,
      },
    },
    {
      name: 'title',
      type: 'text',
      label: 'Titre affiché',
      required: true,
      localized: true,
      admin: { description: 'Titre d’origine du document. Traduit par langue.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'documentType',
          type: 'select',
          label: 'Type de document',
          required: true,
          defaultValue: 'brochure',
          options: documentTypeOptions.map((o) => ({ ...o })),
          admin: { width: '34%' },
        },
        {
          name: 'date',
          type: 'date',
          label: 'Date',
          admin: {
            width: '33%',
            date: { pickerAppearance: 'monthOnly', displayFormat: 'MMMM yyyy' },
            description: 'Mois et année du document.',
          },
        },
        {
          name: 'language',
          type: 'select',
          label: 'Langue du document',
          required: true,
          defaultValue: 'fr',
          options: documentLanguageOptions.map((o) => ({ ...o })),
          admin: {
            width: '33%',
            description: 'Langue du fichier lui-même, pas de la page.',
          },
        },
      ],
    },
  ]

  if (linkPost) {
    const relatedPost: RelationshipField = {
      name: 'relatedPost',
      type: 'relationship',
      label: 'Édition ou article lié',
      relationTo: 'posts',
      admin: {
        description: 'Facultatif. Affiche « Lié à » sous le document et le relie à l’article.',
      },
      validate: async (value, options) => {
        const base = await relationship(value, options)
        if (base !== true) return base
        const postId = relationId((value as number | { id: number } | null) ?? null)
        if (postId === null) return true
        const projectId = options.id ?? (options.data as { id?: number } | undefined)?.id
        if (!projectId) return 'Enregistrez d’abord le projet, puis liez un article de ce projet.'
        const post = await options.req.payload.findByID({
          collection: 'posts',
          id: postId,
          depth: 0,
          select: { project: true },
          overrideAccess: true,
          disableErrors: true,
          req: options.req,
        })
        return post && String(relationId(post.project)) === String(projectId)
          ? true
          : 'L’article lié doit appartenir à ce projet.'
      },
    }
    fields.push(relatedPost)
  }

  fields.push({
    name: 'description',
    type: 'textarea',
    label: 'Description',
    localized: true,
    maxLength: 160,
    admin: { description: 'Une ligne : ce que contient le document (160 caractères max.).' },
  })

  return {
    name: 'attachments',
    type: 'array',
    label: 'Documents',
    labels: { singular: 'Document', plural: 'Documents' },
    maxRows,
    admin: {
      initCollapsed: true,
      description: 'Le plus récent en premier. Glissez pour réordonner.',
      components: { RowLabel: '/components/admin/AttachmentRowLabel#AttachmentRowLabel' },
    },
    validate: (value, options) => {
      const base = array(value, options)
      if (base !== true) return base
      return duplicateFiles(value).length
        ? 'Le même fichier est joint plusieurs fois : gardez une seule ligne par document.'
        : true
    },
    fields,
  }
}

/** Contenu de l’onglet « Documents » (guide + tableau). */
export const documentsTab = (options: { linkPost?: boolean } = {}): Field[] => [
  attachmentsGuide,
  attachments(options),
]
