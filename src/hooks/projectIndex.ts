import { sql } from '@payloadcms/db-postgres'
import {
  ValidationError,
  type CollectionAfterChangeHook,
  type CollectionAfterDeleteHook,
  type CollectionBeforeChangeHook,
  type CollectionBeforeValidateHook,
  type Payload,
  type PayloadRequest,
} from 'payload'

import { publicPostWhere } from '@/lib/data/availability'
import { locales, sourceLocale, type Locale } from '@/lib/i18n/config'
import {
  countH2,
  evaluateProjectCompleteness,
  type Completeness,
  type ProjectCompletenessInput,
} from '@/lib/projects/completeness'

type Id = number | string
type Doc = Record<string, unknown>

/** Valeur stockée dans `indexMissing` (par locale) et lue par la barre latérale admin. */
export type StoredCompleteness = Completeness & { evaluatedAt: string }

const isPlainObject = (v: unknown): v is Doc =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/** Fusion profonde des groupes (les tableaux et valeurs simples entrants remplacent l’existant). */
function deepMerge(base: unknown, incoming: unknown): unknown {
  if (incoming === undefined) return base
  if (isPlainObject(base) && isPlainObject(incoming)) {
    const out: Doc = { ...base }
    for (const [key, value] of Object.entries(incoming)) out[key] = deepMerge(base[key], value)
    return out
  }
  return incoming
}

function hasText(node: unknown): boolean {
  if (!isPlainObject(node)) return false
  if (typeof node.text === 'string' && node.text.trim()) return true
  if (node.type === 'block' || node.type === 'upload') return true
  return Array.isArray(node.children) && node.children.some(hasText)
}

/** Contenu de projet non vide → au moins un intertitre H2 (D-06). */
export const projectBodyValidate: CollectionBeforeValidateHook = ({ data, req }) => {
  const body = data?.body as { root?: unknown } | undefined
  if (body && hasText(body.root) && countH2(body) < 1) {
    throw new ValidationError({
      collection: 'projects',
      errors: [
        {
          path: 'body',
          message: 'Le contenu doit comporter au moins un intertitre H2.',
        },
      ],
      req,
    })
  }
  return data
}

/** Trace qui a coché « valeur propre AJM » et quand. */
export const editorialChecksBeforeChange: CollectionBeforeChangeHook = ({
  data,
  originalDoc,
  req,
}) => {
  const checks = data.editorialChecks as Doc | undefined
  if (!checks || checks.originalValueConfirmed === undefined) return data
  const before = (originalDoc?.editorialChecks as Doc | undefined)?.originalValueConfirmed === true
  const after = checks.originalValueConfirmed === true
  if (after && !before) {
    data.editorialChecks = {
      ...checks,
      confirmedBy: req.user?.id ?? null,
      confirmedAt: new Date().toISOString(),
    }
  } else if (!after) {
    data.editorialChecks = { ...checks, confirmedBy: null, confirmedAt: null }
  }
  return data
}

async function publicPostsFacts(
  payload: Payload,
  projectId: Id | undefined,
  milestonePostIds: Id[],
  locale: Locale,
  req?: PayloadRequest,
) {
  const where = publicPostWhere(locale)
  const count = projectId
    ? (
        await payload.count({
          collection: 'posts',
          where: { and: [where, { project: { equals: projectId } }] },
          overrideAccess: true,
          req,
        })
      ).totalDocs
    : 0
  let publishedPostIds: Id[] = []
  if (milestonePostIds.length) {
    const found = await payload.find({
      collection: 'posts',
      where: { and: [where, { id: { in: milestonePostIds } }] },
      select: {},
      depth: 0,
      limit: milestonePostIds.length,
      pagination: false,
      overrideAccess: true,
      req,
    })
    publishedPostIds = found.docs.map((d) => d.id)
  }
  return { count, publishedPostIds }
}

const milestonePosts = (doc: Doc): Id[] =>
  ((doc.milestones as Array<{ post?: unknown }> | undefined) ?? [])
    .map((m) => (isPlainObject(m.post) ? (m.post.id as Id) : (m.post as Id | null | undefined)))
    .filter((id): id is Id => id !== null && id !== undefined)

/** Évalue un document de projet (lu dans une seule locale, sans repli). */
export async function evaluateProjectDoc(
  payload: Payload,
  doc: Doc,
  locale: Locale,
  req?: PayloadRequest,
): Promise<StoredCompleteness> {
  const facts = await publicPostsFacts(
    payload,
    doc.id as Id | undefined,
    milestonePosts(doc),
    locale,
    req,
  )
  const result = evaluateProjectCompleteness(doc as ProjectCompletenessInput, {
    locale,
    sourceLocale: 'fr',
    publishedPostCount: facts.count,
    publishedPostIds: facts.publishedPostIds,
    sourceUpdatedAt: (doc.translationSourceUpdatedAt as string | null | undefined) ?? null,
  })
  return { ...result, evaluatedAt: new Date().toISOString() }
}

/** Calcule l’indexation de la locale enregistrée, avant écriture. */
export const projectIndexBeforeChange: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  req,
  context,
}) => {
  if (context.skipIndexRecalc) return data
  const locale = (req.locale as Locale | undefined) ?? sourceLocale
  const merged = deepMerge(originalDoc ?? {}, data) as Doc
  const result = await evaluateProjectDoc(req.payload, merged, locale, req)
  data.indexStatus = result.indexable ? 'index' : 'noindex'
  data.indexMissing = result
  return data
}

const sameResult = (doc: Doc, result: StoredCompleteness) => {
  const stored = doc.indexMissing as StoredCompleteness | null | undefined
  return (
    doc.indexStatus === (result.indexable ? 'index' : 'noindex') &&
    JSON.stringify(stored?.criteria ?? null) === JSON.stringify(result.criteria) &&
    (stored?.override ?? null) === (result.override ?? null)
  )
}

/**
 * Recalcule l’indexation d’un projet dans chaque locale (ou `only`, sauf `except`) et n’écrit
 * que ce qui change. Écritures marquées pour ne relancer ni traduction ni recalcul.
 */
export async function recomputeProjectIndex(
  payload: Payload,
  projectId: Id,
  {
    except,
    only,
    req,
  }: { except?: Locale; only?: readonly Locale[]; req?: PayloadRequest } = {},
): Promise<void> {
  for (const locale of only ?? locales) {
    if (locale === except) continue
    const doc = (await payload.findByID({
      collection: 'projects',
      id: projectId,
      locale,
      fallbackLocale: false,
      depth: 0,
      overrideAccess: true,
      disableErrors: true,
      req,
    })) as Doc | null
    if (!doc) return
    const result = await evaluateProjectDoc(payload, doc, locale, req)
    if (sameResult(doc, result)) continue
    await writeIndexStatus(payload, projectId, locale, result, req)
  }
}

type DrizzleLike = { execute: (query: unknown) => Promise<unknown> }

/**
 * Écrit `indexStatus` / `indexMissing` d’une seule locale par un UPDATE ciblé sur la table des
 * locales, dans la transaction de la requête. Un `payload.update` dans une autre locale
 * validerait ses champs requis (encore vides tant que la traduction n’est pas écrite) et
 * bloquerait l’enregistrement français ; l’adaptateur, lui, réécrit toutes les lignes de locale.
 * Sans ligne pour cette locale (rien de traduit), il n’y a rien à indexer : aucune écriture.
 */
async function writeIndexStatus(
  payload: Payload,
  projectId: Id,
  locale: Locale,
  result: StoredCompleteness,
  req?: PayloadRequest,
): Promise<void> {
  const adapter = payload.db as unknown as {
    drizzle: DrizzleLike
    sessions?: Record<string | number, { db?: DrizzleLike } | undefined>
  }
  const transactionID = req?.transactionID ? await req.transactionID : undefined
  const db =
    (transactionID !== undefined && adapter.sessions?.[transactionID]?.db) || adapter.drizzle
  await db.execute(sql`
    UPDATE "projects_locales"
    SET "index_status" = ${result.indexable ? 'index' : 'noindex'},
        "index_missing" = ${JSON.stringify(result)}::jsonb
    WHERE "_parent_id" = ${Number(projectId)} AND "_locale" = ${locale}
  `)
}

/** Après enregistrement d’un projet : les autres locales dépendent du texte source FR. */
export const projectIndexAfterChange: CollectionAfterChangeHook = async ({ doc, req, context }) => {
  if (context.skipIndexRecalc) return doc
  const locale = (req.locale as Locale | undefined) ?? sourceLocale
  await recomputeProjectIndex(req.payload, doc.id as Id, { except: locale, req })
  return doc
}

const projectIdOf = (value: unknown): Id | null =>
  isPlainObject(value) ? ((value.id as Id) ?? null) : ((value as Id | null | undefined) ?? null)

/** Un article change de projet, de statut ou de relecture : recalcul des projets concernés. */
export const postProjectIndexAfterChange: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  req,
  context,
}) => {
  // Écritures de statut du job de traduction : sans effet sur la visibilité.
  if (context.skipIndexRecalc || context.skipRevalidate) return doc
  const ids = new Set(
    [projectIdOf(doc.project), projectIdOf(previousDoc?.project)].filter(
      (id): id is Id => id !== null,
    ),
  )
  for (const id of ids) await recomputeProjectIndex(req.payload, id, { req })
  return doc
}

export const postProjectIndexAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  const id = projectIdOf(doc.project)
  if (id !== null) await recomputeProjectIndex(req.payload, id, { req })
  return doc
}
