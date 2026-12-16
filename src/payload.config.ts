import { postgresAdapter } from '@payloadcms/db-postgres'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { en } from '@payloadcms/translations/languages/en'
import { fr } from '@payloadcms/translations/languages/fr'
import { timingSafeEqual } from 'crypto'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Media } from './collections/Media'
import { Partners } from './collections/Partners'
import { Posts } from './collections/Posts'
import { PressMedia } from './collections/PressMedia'
import { Projects } from './collections/Projects'
import { RateLimits } from './collections/RateLimits'
import { Users } from './collections/Users'
import { richContentEditor } from './fields/richContent'
import { SiteSettings } from './globals/SiteSettings'
import { TRANSLATION_QUEUE } from './hooks/translation'
import { translateDocumentTask } from './jobs/translateDocument'
import { localeMeta, locales } from './lib/i18n/config'
import { consumeRateLimit, getClientIp, rateLimitRules } from './lib/rate-limit'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const isProduction = process.env.NODE_ENV === 'production'

/** Comparaison à temps constant du jeton du cron Vercel (Authorization: Bearer CRON_SECRET). */
function isCronRequest(header: string | null): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret || !header) return false
  const expected = Buffer.from(`Bearer ${secret}`)
  const received = Buffer.from(header)
  return expected.length === received.length && timingSafeEqual(expected, received)
}

if (isProduction && !process.env.PAYLOAD_SECRET) {
  throw new Error('PAYLOAD_SECRET manquant.')
}

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' — Administration AJM' },
    dateFormat: 'dd/MM/yyyy HH:mm',
  },
  i18n: {
    supportedLanguages: { fr, en },
    fallbackLanguage: 'fr',
  },
  localization: {
    locales: locales.map((code) => ({
      code,
      label: localeMeta[code].nativeName,
      rtl: localeMeta[code].dir === 'rtl',
    })),
    defaultLocale: 'fr',
    // Repli FR pour les libellés de taxonomie / médias. Les publications sont lues sans repli
    // (fallbackLocale: false) afin de ne jamais présenter du FR comme une traduction.
    fallback: true,
  },
  collections: [Posts, Projects, Partners, PressMedia, Media, Users, RateLimits],
  globals: [SiteSettings],
  editor: richContentEditor,
  secret: process.env.PAYLOAD_SECRET || 'dev-only-insecure-secret',
  graphQL: { disable: true },
  // Limite la population des relations, y compris les requêtes REST anonymes.
  maxDepth: 3,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    migrationDir: path.resolve(dirname, 'migrations'),
    // Le schéma de production évolue uniquement par migrations versionnées.
    push: false,
  }),
  upload: {
    limits: { fileSize: 25 * 1024 * 1024 },
  },
  sharp,
  jobs: {
    tasks: [translateDocumentTask],
    deleteJobOnComplete: true,
    access: {
      // Exécution des jobs : admin connecté, ou cron Vercel (Authorization: Bearer CRON_SECRET).
      run: async ({ req }) => {
        if (req.user) return true
        const authorized = isCronRequest(req.headers.get('authorization'))
        if (!authorized) {
          await consumeRateLimit(req.payload, rateLimitRules.jobsRun, getClientIp(req.headers))
        }
        return authorized
      },
    },
    // En local (serveur long), exécution périodique. Sur Vercel : cron (voir vercel.json).
    autoRun: isProduction
      ? undefined
      : [{ cron: '*/1 * * * *', queue: TRANSLATION_QUEUE, limit: 10 }],
  },
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
      // Envoi direct navigateur → Blob (évite la limite de 4,5 Mo des fonctions Vercel).
      clientUploads: true,
    }),
  ],
})
