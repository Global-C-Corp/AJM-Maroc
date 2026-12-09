/**
 * Limitation de débit applicative (couche 2 sur 3 : Cloudflare → application → Payload auth).
 *
 * Compteur à fenêtre fixe stocké dans PostgreSQL (table `rate_limits`, collection
 * interne Payload) : fonctionne entre instances serverless. Upsert atomique en SQL.
 * Les identifiants (IP) sont hachés avec un sel serveur : aucune IP brute n’est stockée.
 *
 * TODO(AJM): seuils finaux. Les valeurs ci-dessous sont des valeurs de départ prudentes,
 * différentes par route (pas de seuil universel).
 */
import { createHash } from 'node:crypto'

import { sql, type PostgresAdapter } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'

export type RateLimitRule = { id: string; limit: number; windowSeconds: number }

export const rateLimitRules = {
  /** Formulaire de contact : 5 messages / 10 min / IP. */
  contact: { id: 'contact', limit: 5, windowSeconds: 600 },
  /** Formulaire de contact : 20 messages / 24 h / IP. */
  contactDaily: { id: 'contact-daily', limit: 20, windowSeconds: 86_400 },
  /** Connexion admin : 10 tentatives / 15 min / IP (en plus du verrouillage par compte). */
  login: { id: 'login', limit: 10, windowSeconds: 900 },
  /** Mot de passe oublié : 5 demandes / heure / IP. */
  forgotPassword: { id: 'forgot-password', limit: 5, windowSeconds: 3600 },
  /** Déclenchement manuel des jobs : 30 / 10 min / IP. */
  jobsRun: { id: 'jobs-run', limit: 30, windowSeconds: 600 },
} as const satisfies Record<string, RateLimitRule>

export type RateLimitResult = { allowed: boolean; remaining: number; resetAt: Date }

/** IP cliente. `cf-connecting-ip` n’est fiable que derrière Cloudflare (TRUST_CLOUDFLARE=true). */
export function getClientIp(headers: Headers): string {
  if (process.env.TRUST_CLOUDFLARE === 'true') {
    const cf = headers.get('cf-connecting-ip')
    if (cf) return cf.trim()
  }
  const real = headers.get('x-real-ip')
  if (real) return real.trim()
  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0]!.trim()
  return 'unknown'
}

function bucketKey(rule: RateLimitRule, identifier: string): string {
  const salt = process.env.PAYLOAD_SECRET ?? ''
  const digest = createHash('sha256').update(`${salt}:${identifier}`).digest('hex').slice(0, 32)
  return `${rule.id}:${digest}`
}

// Repli mémoire (par instance) si la base est indisponible : mieux que rien, journalisé.
const memory = new Map<string, { count: number; resetAt: number }>()
function consumeInMemory(key: string, rule: RateLimitRule): RateLimitResult {
  const now = Date.now()
  const entry = memory.get(key)
  const fresh = !entry || entry.resetAt <= now
  const next = fresh
    ? { count: 1, resetAt: now + rule.windowSeconds * 1000 }
    : { ...entry, count: entry.count + 1 }
  memory.set(key, next)
  if (memory.size > 10_000) memory.clear()
  return {
    allowed: next.count <= rule.limit,
    remaining: Math.max(0, rule.limit - next.count),
    resetAt: new Date(next.resetAt),
  }
}

export async function consumeRateLimit(
  payload: Payload,
  rule: RateLimitRule,
  identifier: string,
): Promise<RateLimitResult> {
  const key = bucketKey(rule, identifier)
  try {
    const db = payload.db as unknown as PostgresAdapter
    const result = await db.drizzle.execute(sql`
      INSERT INTO rate_limits (key, count, reset_at, updated_at, created_at)
      VALUES (${key}, 1, now() + make_interval(secs => ${rule.windowSeconds}), now(), now())
      ON CONFLICT (key) DO UPDATE SET
        count = CASE WHEN rate_limits.reset_at <= now() THEN 1 ELSE rate_limits.count + 1 END,
        reset_at = CASE WHEN rate_limits.reset_at <= now()
          THEN now() + make_interval(secs => ${rule.windowSeconds}) ELSE rate_limits.reset_at END,
        updated_at = now()
      RETURNING count, reset_at
    `)
    const row = (
      result as unknown as { rows: Array<{ count: string | number; reset_at: string | Date }> }
    ).rows[0]
    const count = Number(row?.count ?? 1)
    // Nettoyage opportuniste des fenêtres expirées.
    if (Math.random() < 0.01) {
      void db.drizzle
        .execute(sql`DELETE FROM rate_limits WHERE reset_at < now() - interval '1 day'`)
        .catch(() => {})
    }
    return {
      allowed: count <= rule.limit,
      remaining: Math.max(0, rule.limit - count),
      resetAt: new Date(row?.reset_at ?? Date.now()),
    }
  } catch (error) {
    payload.logger.warn(
      { err: error },
      `[rate-limit] base indisponible, repli mémoire (${rule.id})`,
    )
    return consumeInMemory(key, rule)
  }
}

export function retryAfterSeconds(result: RateLimitResult): number {
  return Math.max(1, Math.ceil((result.resetAt.getTime() - Date.now()) / 1000))
}
