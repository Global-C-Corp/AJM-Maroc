import type { CollectionConfig } from 'payload'

/**
 * Compteurs de limitation de débit (interne). Jamais exposé publiquement,
 * masqué de l’admin. Écrit par `src/lib/rate-limit` en SQL atomique.
 */
export const RateLimits: CollectionConfig = {
  slug: 'rate-limits',
  admin: { hidden: true },
  access: {
    read: () => false,
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    { name: 'key', type: 'text', required: true, unique: true, index: true },
    { name: 'count', type: 'number', required: true, defaultValue: 0 },
    { name: 'resetAt', type: 'date', required: true, index: true },
  ],
}
