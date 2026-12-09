import type { Field } from 'payload'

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
 */
export function translationFields(): Field[] {
  return [
    {
      name: 'translationSourceHash',
      type: 'text',
      admin: { hidden: true },
    },
    {
      name: 'requestTranslation',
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
        ],
      })),
    },
  ]
}
