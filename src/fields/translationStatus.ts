import type { Field } from 'payload'

import { authenticatedField } from '@/access'

import { localeMeta, targetLocales } from '@/lib/i18n/config'

export const translationStatusOptions = [
  { label: 'Traduction en cours', value: 'translating' },
  { label: 'À jour', value: 'up-to-date' },
  { label: 'Obsolète (source FR modifiée)', value: 'outdated' },
  { label: 'Erreur', value: 'error' },
] as const

export type TranslationStatus = (typeof translationStatusOptions)[number]['value']

/**
 * Statut de traduction par locale cible (le français est toujours la « source »).
 * Champs non localisés : un seul document par contenu, pas de duplication par langue.
 *
 * `review: true` ajoute la relecture humaine par locale (D-06) : une traduction n’est publiée,
 * au sitemap et en hreflang qu’une fois relue ; toute écriture du job de traduction l’efface.
 */
export function translationFields({
  review = false,
  privateRead = false,
}: {
  review?: boolean
  /**
   * Lecture réservée aux utilisateurs connectés (API publique) : état interne du flux de
   * traduction. Les lectures serveur du site passent par `overrideAccess` avec sélection
   * explicite. Non activé pour Posts : leurs requêtes publiques filtrent sur ces champs.
   */
  privateRead?: boolean
} = {}): Field[] {
  const access = privateRead ? { access: { read: authenticatedField } } : {}
  return [
    {
      name: 'translationSourceHash',
      ...access,
      type: 'text',
      admin: { hidden: true },
    },
    {
      // Dernière modification du texte source FR (hash modifié) : une relecture antérieure
      // signale une traduction obsolète.
      name: 'translationSourceUpdatedAt',
      ...access,
      type: 'date',
      admin: { hidden: true },
    },
    {
      name: 'requestTranslation',
      ...access,
      type: 'checkbox',
      label: 'Relancer la traduction automatique à l’enregistrement',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Français = source. La traduction EN / AR / HE est lancée automatiquement en arrière-plan quand le contenu français change.',
      },
    },
    {
      name: 'translations',
      ...access,
      type: 'group',
      label: 'État des traductions',
      admin: { position: 'sidebar' },
      fields: targetLocales.map((locale): Field => ({
        name: locale,
        type: 'group',
        label: `${localeMeta[locale].frenchName} (${locale.toUpperCase()})`,
        fields: [
          {
            name: 'status',
            type: 'select',
            label: 'Statut',
            options: translationStatusOptions.map((o) => ({ ...o })),
            admin: { readOnly: true, description: 'Vide = jamais traduit.' },
          },
          { name: 'translatedAt', type: 'date', label: 'Traduit le', admin: { readOnly: true } },
          {
            name: 'manual',
            type: 'checkbox',
            label: 'Saisie manuelle',
            admin: { readOnly: true },
          },
          {
            name: 'error',
            type: 'textarea',
            label: 'Erreur',
            admin: { readOnly: true, condition: (_data, sibling) => sibling?.status === 'error' },
          },
          ...(review ? reviewFields() : []),
        ],
      })),
    },
  ]
}

/** Relecture humaine : date + relecteur. Le relecteur est renseigné automatiquement. */
export function reviewFields(): Field[] {
  return [
    {
      name: 'reviewedAt',
      type: 'date',
      label: 'Relu le',
      admin: {
        description:
          'Relecture humaine AJM. Vide = langue non publiée (ni sitemap ni hreflang). Effacé à chaque nouvelle traduction automatique.',
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'reviewedBy',
      type: 'relationship',
      relationTo: 'users',
      label: 'Relu par',
      admin: { readOnly: true },
      hooks: {
        beforeChange: [
          ({ value, siblingData, previousSiblingDoc, req }) => {
            const reviewedAt = siblingData?.reviewedAt
            if (reviewedAt === undefined) return value
            if (!reviewedAt) return null
            if (reviewedAt !== previousSiblingDoc?.reviewedAt && req.user) return req.user.id
            return value
          },
        ],
      },
    },
  ]
}
