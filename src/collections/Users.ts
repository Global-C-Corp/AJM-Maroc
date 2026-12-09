import { APIError, type CollectionConfig } from 'payload'

import { authenticated } from '@/access'
import { consumeRateLimit, getClientIp, rateLimitRules, retryAfterSeconds } from '@/lib/rate-limit'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Utilisateur', plural: 'Utilisateurs' },
  admin: {
    useAsTitle: 'email',
    group: 'Administration',
    defaultColumns: ['name', 'email', 'updatedAt'],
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
    create: authenticated,
    update: authenticated,
    delete: authenticated,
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
  },
  fields: [{ name: 'name', type: 'text', label: 'Nom' }],
}
