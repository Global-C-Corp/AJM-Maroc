import type { GlobalConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { httpsUrlValidator } from '@/fields/url'
import { cacheTags, revalidateGlobal } from '@/hooks/revalidate'

export const socialNetworkOptions = [
  { label: 'Facebook', value: 'facebook' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'YouTube', value: 'youtube' },
  { label: 'LinkedIn', value: 'linkedin' },
  { label: 'X (Twitter)', value: 'x' },
  { label: 'TikTok', value: 'tiktok' },
  { label: 'Autre', value: 'other' },
] as const

/**
 * Réglages institutionnels du site. Aucun secret ici (lecture publique) :
 * les clés API restent dans les variables d’environnement.
 */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Réglages du site',
  admin: { group: 'Administration' },
  access: { read: anyone, update: authenticated },
  hooks: { afterChange: [revalidateGlobal([cacheTags.siteSettings])] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Organisation',
          fields: [
            {
              name: 'siteName',
              type: 'text',
              label: 'Nom du site',
              defaultValue: 'AJM',
              required: true,
            },
            {
              name: 'organizationName',
              type: 'text',
              label: 'Nom de l’organisation',
              defaultValue: 'Les Amis du Judaïsme Marocain',
              required: true,
            },
            {
              name: 'organizationLogo',
              type: 'upload',
              relationTo: 'media',
              label: 'Logo AJM',
              admin: { description: 'Utilisé dans les données structurées Organization.' },
            },
            {
              name: 'defaultPublisher',
              type: 'text',
              label: 'Éditeur par défaut des publications',
              defaultValue: 'Les Amis du Judaïsme Marocain — AJM',
            },
            {
              name: 'socialProfiles',
              type: 'array',
              label: 'Réseaux sociaux',
              labels: { singular: 'Profil', plural: 'Profils' },
              admin: {
                description:
                  'TODO(AJM) : URLs officielles. La section « Réseaux sociaux » n’apparaît que si au moins un profil est renseigné.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'network',
                      type: 'select',
                      label: 'Réseau',
                      required: true,
                      options: socialNetworkOptions.map((o) => ({ ...o })),
                      admin: { width: '35%' },
                    },
                    {
                      name: 'url',
                      type: 'text',
                      label: 'URL',
                      required: true,
                      validate: httpsUrlValidator,
                      admin: { width: '65%' },
                    },
                  ],
                },
                { name: 'handle', type: 'text', label: 'Identifiant affiché (optionnel)' },
              ],
            },
          ],
        },
        {
          label: 'Contact',
          fields: [
            {
              name: 'contact',
              type: 'group',
              label: 'Coordonnées',
              fields: [
                {
                  name: 'officeAddress',
                  type: 'textarea',
                  label: 'Bureau — adresse',
                  localized: true,
                  admin: { description: 'Adresse rédigée dans chaque langue (arabe, hébreu…).' },
                },
                { name: 'headOfficeAddress', type: 'textarea', label: 'Siège social — adresse' },
                {
                  name: 'headOfficeConfirmed',
                  type: 'checkbox',
                  label: 'Adresse du siège social validée',
                  defaultValue: false,
                  admin: {
                    description:
                      'TODO(AJM) : le nom du quartier a été reçu corrompu. L’adresse du siège ne s’affiche qu’une fois validée.',
                  },
                },
                { name: 'phone', type: 'text', label: 'Téléphone' },
                { name: 'email', type: 'email', label: 'E-mail' },
              ],
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            { name: 'homeMetaTitle', type: 'text', label: 'Accueil — meta title', localized: true },
            {
              name: 'homeMetaDescription',
              type: 'textarea',
              label: 'Accueil — meta description',
              localized: true,
            },
            {
              name: 'homeOgImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Accueil — image de partage',
            },
            {
              name: 'newsMetaTitle',
              type: 'text',
              label: 'Actualités — meta title',
              localized: true,
            },
            {
              name: 'newsMetaDescription',
              type: 'textarea',
              label: 'Actualités — meta description',
              localized: true,
            },
            {
              name: 'defaultOgImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Image de partage par défaut (1200 × 630)',
            },
          ],
        },
        {
          label: 'Mesure d’audience',
          fields: [
            {
              name: 'gtmId',
              type: 'text',
              label: 'Google Tag Manager — ID du conteneur',
              admin: {
                description:
                  'Format GTM-XXXXXXX. TODO(AJM). GA4 se configure dans GTM. Chargé uniquement selon le consentement.',
              },
              validate: (value: unknown) =>
                !value || (typeof value === 'string' && /^GTM-[A-Z0-9]{4,12}$/.test(value))
                  ? true
                  : 'Format attendu : GTM-XXXXXXX',
            },
            {
              name: 'consentMode',
              type: 'select',
              label: 'Google Consent Mode',
              defaultValue: 'basic',
              options: [
                { label: 'Basic — GTM chargé seulement après consentement', value: 'basic' },
                {
                  label: 'Advanced — GTM chargé avec signaux refusés par défaut',
                  value: 'advanced',
                },
              ],
              admin: { description: 'TODO(AJM) : choix final Basic / Advanced.' },
            },
          ],
        },
      ],
    },
  ],
}
