import config from '@payload-config'
import { type NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

import { getContactDelivery } from '@/lib/contact/delivery'
import {
  countLinks,
  contactSchema,
  HONEYPOT_FIELD,
  MAX_BODY_BYTES,
  MAX_LINKS_IN_MESSAGE,
  MIN_FILL_MS,
} from '@/lib/contact/schema'
import { format, getDictionary, isLocale, type Locale } from '@/lib/i18n'
import { homeAnchor } from '@/lib/i18n/routes'
import { consumeRateLimit, getClientIp, rateLimitRules, retryAfterSeconds } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

type ErrorCode =
  'invalid' | 'spam' | 'rateLimited' | 'unavailable' | 'generic' | 'forbidden' | 'tooLarge'

/**
 * POST /api/contact — validation serveur, limitation de débit (par IP hachée),
 * anti-spam (pot de miel, délai minimal, liens), taille maximale, contrôle d’origine.
 * JSON pour le formulaire amélioré (JS) ; HTML minimal si soumis sans JavaScript.
 */
export async function POST(request: NextRequest) {
  const contentType = request.headers.get('content-type') ?? ''
  const isJson = contentType.includes('application/json')
  let locale: Locale = 'fr'
  let contactEmail = ''

  const respond = (
    status: number,
    body: { ok: boolean; code?: ErrorCode; errors?: Record<string, string> },
    headers?: Record<string, string>,
  ) => {
    const baseHeaders = { 'Cache-Control': 'no-store', ...headers }
    if (isJson) return NextResponse.json(body, { status, headers: baseHeaders })
    return new NextResponse(noJsPage(locale, body.ok, body.code, contactEmail), {
      status,
      headers: { ...baseHeaders, 'Content-Type': 'text/html; charset=utf-8' },
    })
  }

  // Origine : uniquement depuis le site lui-même.
  const origin = request.headers.get('origin')
  if (origin && origin !== request.nextUrl.origin && origin !== process.env.NEXT_PUBLIC_SITE_URL) {
    return respond(403, { ok: false, code: 'forbidden' })
  }

  const declaredLength = Number(request.headers.get('content-length') ?? 0)
  if (declaredLength > MAX_BODY_BYTES) return respond(413, { ok: false, code: 'tooLarge' })
  const raw = await request.text()
  if (raw.length > MAX_BODY_BYTES) return respond(413, { ok: false, code: 'tooLarge' })

  let body: Record<string, unknown>
  try {
    body = isJson
      ? (JSON.parse(raw) as Record<string, unknown>)
      : Object.fromEntries(new URLSearchParams(raw))
  } catch {
    return respond(400, { ok: false, code: 'invalid' })
  }
  if (isLocale(body.locale)) locale = body.locale

  // Pot de miel : réponse neutre, rien n’est transmis.
  if (typeof body[HONEYPOT_FIELD] === 'string' && body[HONEYPOT_FIELD]) {
    return respond(200, { ok: true })
  }
  const elapsed = Number(body.elapsedMs)
  if (Number.isFinite(elapsed) && elapsed < MIN_FILL_MS)
    return respond(400, { ok: false, code: 'spam' })

  const payload = await getPayload({ config })
  if (!isJson) {
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
    contactEmail = settings.contact?.email ?? ''
  }
  const ip = getClientIp(request.headers)
  for (const rule of [rateLimitRules.contact, rateLimitRules.contactDaily]) {
    const result = await consumeRateLimit(payload, rule, ip)
    if (!result.allowed) {
      return respond(
        429,
        { ok: false, code: 'rateLimited' },
        { 'Retry-After': String(retryAfterSeconds(result)) },
      )
    }
  }

  const parsed = contactSchema.safeParse({
    ...body,
    consent: body.consent === true || body.consent === 'on' || body.consent === 'true',
  })
  if (!parsed.success) {
    const errors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? 'form')
      errors[field] ??= issue.message
    }
    return respond(400, { ok: false, code: 'invalid', errors })
  }
  if (countLinks(parsed.data.message) > MAX_LINKS_IN_MESSAGE)
    return respond(400, { ok: false, code: 'spam' })

  const delivery = getContactDelivery()
  if (!delivery) {
    payload.logger.warn(
      '[contact] aucun fournisseur d’envoi configuré (CONTACT_DELIVERY) — TODO(AJM)',
    )
    return respond(503, { ok: false, code: 'unavailable' })
  }
  try {
    await delivery.send({ ...parsed.data, locale })
    return respond(200, { ok: true })
  } catch (error) {
    payload.logger.error({ err: error }, `[contact] échec d’envoi via ${delivery.name}`)
    return respond(502, { ok: false, code: 'generic' })
  }
}

/** Page de réponse pour une soumission sans JavaScript. */
function noJsPage(locale: Locale, ok: boolean, code: ErrorCode | undefined, email: string): string {
  const t = getDictionary(locale)
  const message = ok
    ? t.contact.success
    : code === 'rateLimited'
      ? t.contact.errors.rateLimited
      : code === 'unavailable'
        ? format(t.contact.errors.unavailable, { email })
        : code === 'spam'
          ? t.contact.errors.spam
          : format(t.contact.errors.generic, { email })
  const escape = (s: string) =>
    s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
  const dir = locale === 'ar' || locale === 'he' ? 'rtl' : 'ltr'
  return `<!doctype html><html lang="${locale}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escape(t.contact.heading)} — AJM</title></head><body style="font-family:system-ui,sans-serif;max-width:40rem;margin:4rem auto;padding:0 1rem;color:#171b27"><h1>${escape(t.contact.heading)}</h1><p role="${ok ? 'status' : 'alert'}">${escape(message)}</p><p><a href="${homeAnchor(locale, 'contact')}" style="color:#145dff">${escape(t.notFound.backHome)}</a></p></body></html>`
}
