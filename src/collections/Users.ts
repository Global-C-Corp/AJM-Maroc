import { APIError, type CollectionConfig } from 'payload'

import { adminField, adminOrSelf, administrators, authenticated } from '@/access'
import { cacheTags, revalidateCollection, revalidateCollectionDelete } from '@/hooks/revalidate'
import { consumeRateLimit, getClientIp, rateLimitRules, retryAfterSeconds } from '@/lib/rate-limit'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utilisateur', plural: 'Utilisateurs' },
  admin: {
    useAsTitle: 'email',
    group: 'Administration',
    defaultColumns: ['name', 'email', 'role', 'updatedAt'],
  },
  auth: {
    // Verrouillage par compte après tentatives échouées (couche Payload).
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    read: authenticated,
    create: administrators,
    update: adminOrSelf,
    delete: administrators,
    admin: ({ req }) => Boolean(req.user),
  },
  hooks: {
    // Limitation par IP des connexions / réinitialisations (couche application).
    beforeOperation: [
      async ({ operation, req }) => {
        const rule =
          operation === 'login'
            ? rateLimitRules.login
            : operation === 'forgotPassword'
              ? rateLimitRules.forgotPassword
              : null
        if (!rule) return
        const result = await consumeRateLimit(req.payload, rule, getClientIp(req.headers))
        if (!result.allowed) {
          throw new APIError(
            `Trop de tentatives. Réessayez dans ${Math.ceil(retryAfterSeconds(result) / 60)} minute(s).`,
            429,
            undefined,
            true,
          )
        }
      },
    ],
    // Nom et fonction d’un auteur nommé apparaissent sur les articles (D6).
    afterChange: [revalidateCollection([cacheTags.users])],
    afterDelete: [revalidateCollectionDelete([cacheTags.users])],
  },
  fields: [
    { name: 'name', type: 'text', label: 'Nom' },
    {
      name: 'role',
      type: 'select',
      label: 'Rôle',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Administrateur', value: 'admin' },
        { label: 'Rédacteur', value: 'editor' },
      ],
      access: { create: adminField, update: adminField },
      admin: {
        position: 'sidebar',
        description: 'Administrateur : forçage de l’indexation et gestion des rôles.',
      },
    },
    {
      name: 'jobTitle',
      type: 'text',
      label: 'Fonction (publique)',
      localized: true,
      admin: { description: 'Affichée pour un auteur nommé ou un responsable de page.' },
    },
    {
      name: 'bio',
      type: 'textarea',
      label: 'Biographie courte (publique)',
      localized: true,
      maxLength: 300,
    },
  ],
}
