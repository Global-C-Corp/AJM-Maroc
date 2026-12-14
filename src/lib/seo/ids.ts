import { getSiteUrl } from '@/lib/site-url'
import { projectPath } from '@/lib/i18n/routes'

/**
 * Identifiants d’entité JSON-LD (D-06 §3.2, D19). Stables : ne jamais les changer.
 *
 * Fondés sur `getSiteUrl()` (évalué à l’exécution : `NEXT_PUBLIC_SITE_URL` en production).
 * L’`@id` d’un projet pointe toujours sur l’URL **française** de sa page, quelle que soit la
 * langue de la page qui le référence : une seule entité par projet, toutes langues confondues.
 */
export const SITE_URL = (): string => getSiteUrl()

export const ORG_ID = (): string => `${getSiteUrl()}/#organization`

export const WEBSITE_ID = (): string => `${getSiteUrl()}/#website`

export const projectId = (slug: string): string =>
  `${getSiteUrl()}${projectPath('fr', slug)}#projet`

/** `@id` (et URL) d’un document PDF : son adresse publique, la même sur toutes les pages. */
export const documentUrl = (publicFilename: string): string =>
  `${getSiteUrl()}/documents/${publicFilename}`
