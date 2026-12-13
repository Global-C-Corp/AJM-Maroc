import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

/**
 * Content-Security-Policy du site public (pas de l’admin Payload).
 *
 * - `script-src 'unsafe-inline'` est nécessaire tant que les pages restent
 *   statiques/ISR : Next.js injecte des scripts inline (payload RSC) et une CSP
 *   à nonce forcerait le rendu dynamique de toutes les pages.
 *   TODO(AJM): passer à une CSP à nonce si le rendu dynamique est accepté.
 * - Les domaines Google ne sont présents que pour GTM / GA4 (chargés après consentement).
 */
const publicCsp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com https://www.googletagmanager.com https://*.google-analytics.com https://i.ytimg.com https://i.vimeocdn.com",
  "font-src 'self'",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
  'frame-src https://www.youtube-nocookie.com https://player.vimeo.com https://www.google.com https://maps.google.com https://w.soundcloud.com https://open.spotify.com https://www.googletagmanager.com',
  "media-src 'self' https://*.public.blob.vercel-storage.com",
  'upgrade-insecure-requests',
].join('; ')

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Barre finale (D3) gérée par `src/proxy.ts` sur le site public seulement : `trailingSlash`
  // redirigerait aussi `/api/*` et `/admin/*` (Payload).
  skipTrailingSlashRedirect: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    localPatterns: [{ pathname: '/api/media/file/**' }],
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }],
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        // Site public uniquement : l’admin Payload garde sa propre politique. Les PDF de
        // `/documents/` en sont exclus : `object-src 'none'` peut bloquer la visionneuse PDF
        // intégrée du navigateur (les en-têtes de sécurité communs restent appliqués).
        source: '/((?!admin|api|documents/).*)',
        headers: [{ key: 'Content-Security-Policy', value: publicCsp }],
      },
      {
        // L’API et l’admin ne doivent jamais être indexés.
        source: '/(admin|api)/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
