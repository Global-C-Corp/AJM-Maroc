import type { Access, FieldAccess } from 'payload'

/** Toute personne connectée à l’admin (pas de RBAC complexe en V1). */
export const authenticated: Access = ({ req }) => Boolean(req.user)
export const authenticatedField: FieldAccess = ({ req }) => Boolean(req.user)

export const anyone: Access = () => true

/** Public : uniquement les entrées actives. Admin : tout. */
export const activeOrAuthenticated: Access = ({ req }) =>
  req.user ? true : { active: { equals: true } }

/** Public : uniquement les publications publiées. Admin : tout. */
export const publishedOrAuthenticated: Access = ({ req }) =>
  req.user ? true : { status: { equals: 'published' } }

/** Rôle administrateur (forçage d’indexation, gestion des rôles). */
export function isAdminUser(user: unknown): boolean {
  return Boolean(user && typeof user === 'object' && (user as { role?: string }).role === 'admin')
}

export const adminField: FieldAccess = ({ req }) => isAdminUser(req.user)
