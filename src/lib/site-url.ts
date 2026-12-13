/**
 * URL publique du site, sans barre finale.
 *
 * `NEXT_PUBLIC_SITE_URL` est prioritaire (production : https://ajm-maroc.org).
 * À défaut, sur Vercel : l’URL stable de la branche pour les previews, ou l’URL de
 * production du projet. En local : http://localhost:3000.
 *
 * Serveur uniquement : les variables `VERCEL_*` ne sont pas exposées au navigateur.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (explicit) return explicit.replace(/\/$/, '')
  const host =
    process.env.VERCEL_ENV === 'production'
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL
      : process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL
  return host ? `https://${host}` : 'http://localhost:3000'
}

/**
 * Site public de production : `VERCEL_ENV=production` sur Vercel ; hors Vercel (hébergement
 * autonome, `next start` local), `NODE_ENV=production`. Une seule définition, partagée par
 * robots.txt et les langues publiques (D5), pour qu’une langue ne soit jamais ouverte là où
 * l’exploration est permise. Module pur : utilisable par `proxy.ts`.
 */
export function isProductionSite(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.VERCEL_ENV ? env.VERCEL_ENV === 'production' : env.NODE_ENV === 'production'
}
