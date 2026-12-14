/**
 * Garde des tests qui écrivent en base (intégration, fixtures e2e) : base locale, ou base
 * déclarée jetable (branche Neon de test) par `TEST_DATABASE_DISPOSABLE=1`. Jamais la
 * production, jamais le stockage Blob (les fichiers de test restent sur le disque local).
 * Échec bruyant plutôt qu’un test ignoré.
 */
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]'])

export function assertDisposableDatabase(label: string, env: NodeJS.ProcessEnv = process.env) {
  if (env.VERCEL_ENV === 'production') {
    throw new Error(`${label} : interdit en production (VERCEL_ENV=production).`)
  }
  if (env.BLOB_READ_WRITE_TOKEN) {
    throw new Error(`${label} : retirer BLOB_READ_WRITE_TOKEN (fichiers de test sur disque local).`)
  }
  let host = ''
  try {
    host = new URL(env.DATABASE_URL ?? '').hostname
  } catch {
    // URL absente ou invalide : refusée ci-dessous.
  }
  if (LOCAL_HOSTS.has(host) || env.TEST_DATABASE_DISPOSABLE === '1') return
  throw new Error(
    `${label} : base locale uniquement (DATABASE_URL sur localhost), ou branche de test ` +
      'déclarée par TEST_DATABASE_DISPOSABLE=1. Jamais la base de production.',
  )
}
