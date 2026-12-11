/**
 * Seed éditorial des pages projet (mission D-06 §8) — local et previews UNIQUEMENT.
 *
 *   pnpm seed:projects
 *
 * Idempotent (upsert par slug / nom / URL) et non destructif : un champ déjà rempli par un
 * éditeur n’est jamais écrasé.
 * - 11 projets (`schemaType`, `familyLabel`) ;
 * - Jewish Days : contenu validé mot pour mot (§8.2), case « valeur propre AJM » non cochée et
 *   relecture FR vide → page `noindex` tant qu’AJM n’a pas validé (comportement voulu) ;
 * - partenaires de Jewish Days créés s’ils manquent, inactifs, sans URL ni logo (TODO(AJM)) ;
 * - 6 entrées Presse (§8.3) ;
 * - rattachement des articles FR par slug, uniquement s’ils existent en base (D14).
 */
import { getPayload, type Payload } from 'payload'

import config from '@payload-config'
import {
  jewishDaysContent,
  jewishDaysPartners,
  pressMediaSeeds,
  projectPostLinks,
} from '@/content/projectContent'

import { upsertProjects } from './lib/upsert-projects'

const productionEnv = process.env.VERCEL_ENV
  ? process.env.VERCEL_ENV === 'production'
  : process.env.NODE_ENV === 'production'
if (productionEnv) {
  throw new Error('seed:projects est interdit en production (local et previews uniquement).')
}

const payload = await getPayload({ config })
const log = (msg: string) => payload.logger.info(`[seed:projects] ${msg}`)

const projectIds = await upsertProjects(payload, log)

// --- Articles existants -------------------------------------------------------

const postIdCache = new Map<string, number | null>()
async function postId(p: Payload, slug: string): Promise<number | null> {
  if (postIdCache.has(slug)) return postIdCache.get(slug) ?? null
  const { docs } = await p.find({
    collection: 'posts',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const id = docs[0]?.id ?? null
  postIdCache.set(slug, id)
  return id
}

const missingPosts: string[] = []
const toConfirm: string[] = []
for (const [projectSlug, links] of Object.entries(projectPostLinks)) {
  const projectId = projectIds.get(projectSlug)
  if (!projectId) continue
  for (const link of links) {
    if (link.toConfirm) toConfirm.push(`${projectSlug} ← ${link.slug}`)
    const id = await postId(payload, link.slug)
    if (!id) {
      missingPosts.push(`${projectSlug} ← ${link.slug}`)
      continue
    }
    const post = await payload.findByID({
      collection: 'posts',
      id,
      depth: 0,
      overrideAccess: true,
    })
    if (post.project === projectId) continue
    await payload.update({
      collection: 'posts',
      id,
      data: { project: projectId },
      locale: 'fr',
      overrideAccess: true,
    })
    log(`article rattaché : ${link.slug} → ${projectSlug}`)
  }
}

// --- Partenaires de Jewish Days ----------------------------------------------

const jewishDaysId = projectIds.get('jewish-days')
if (!jewishDaysId) throw new Error('Projet jewish-days introuvable après upsert.')

const partnerIds = new Map<string, number>()
for (const { name } of jewishDaysPartners) {
  const { docs } = await payload.find({
    collection: 'partners',
    where: { name: { equals: name } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const existing = docs[0]
  if (existing) {
    partnerIds.set(name, existing.id)
    const linked = (existing.projects ?? []).map((p) => (typeof p === 'object' ? p.id : p))
    if (!linked.includes(jewishDaysId)) {
      await payload.update({
        collection: 'partners',
        id: existing.id,
        data: { projects: [...linked, jewishDaysId] },
        overrideAccess: true,
      })
      log(`partenaire relié à Jewish Days : ${name}`)
    }
    continue
  }
  // Inactif : n’apparaît pas dans la section « Partenaires » de l’accueil tant qu’AJM n’a pas
  // fourni logo et catégorie (TODO(AJM)) ; la page projet affiche le nom et le rôle.
  const created = await payload.create({
    collection: 'partners',
    data: { name, active: false, projects: [jewishDaysId] },
    overrideAccess: true,
  })
  partnerIds.set(name, created.id)
  log(`partenaire créé (inactif, sans URL ni logo) : ${name}`)
}

// --- Contenu Jewish Days (§8.2) ----------------------------------------------

const jd = await payload.findByID({
  collection: 'projects',
  id: jewishDaysId,
  locale: 'fr',
  fallbackLocale: false,
  depth: 0,
  overrideAccess: true,
})

const empty = (value: unknown) =>
  value === null || value === undefined || value === '' || (Array.isArray(value) && !value.length)
const bodyIsEmpty = (body: unknown) =>
  !body ||
  !((body as { root?: { children?: unknown[] } }).root?.children ?? []).some((node) =>
    JSON.stringify(node).includes('"text":"'),
  )
const dayOf = (iso: string | null | undefined) => (iso ? iso.slice(0, 10) : null)

const patch: Record<string, unknown> = {}
if (empty(jd.definition)) patch.definition = jewishDaysContent.definition

const facts = jd.facts ?? {}
const factsPatch: Record<string, unknown> = {}
if (empty(facts.since)) factsPatch.since = jewishDaysContent.facts.since
if (empty(facts.places)) factsPatch.places = jewishDaysContent.facts.places.map((p) => ({ ...p }))
if (empty(facts.frequency)) factsPatch.frequency = jewishDaysContent.facts.frequency
if (empty(facts.programme)) factsPatch.programme = jewishDaysContent.facts.programme
if (Object.keys(factsPatch).length) patch.facts = { ...facts, ...factsPatch }

if (bodyIsEmpty(jd.body)) patch.body = jewishDaysContent.body

if (empty(jd.milestones)) {
  patch.milestones = await Promise.all(
    jewishDaysContent.milestones.map(async ({ postSlug, ...m }) => ({
      ...m,
      post: await postId(payload, postSlug),
    })),
  )
} else {
  // Étapes déjà saisies : complète seulement le lien vers l’article s’il existe désormais.
  let changed = false
  const rows = await Promise.all(
    (jd.milestones ?? []).map(async (row) => {
      if (row.post) return row
      const seed = jewishDaysContent.milestones.find((m) => m.date.slice(0, 10) === dayOf(row.date))
      const id = seed ? await postId(payload, seed.postSlug) : null
      if (!id) return row
      changed = true
      return { ...row, post: id }
    }),
  )
  if (changed) patch.milestones = rows
}

if (empty(jd.keyFigures)) patch.keyFigures = jewishDaysContent.keyFigures.map((k) => ({ ...k }))
if (empty(jd.sources)) patch.sources = jewishDaysContent.sources.map((s) => ({ ...s }))
if (empty(jd.partners)) {
  patch.partners = jewishDaysPartners.map(({ name, role, period }) => ({
    partner: partnerIds.get(name),
    role,
    period,
  }))
}

if (Object.keys(patch).length) {
  await payload.update({
    collection: 'projects',
    id: jewishDaysId,
    locale: 'fr',
    data: patch,
    overrideAccess: true,
  })
  log(`Jewish Days complété : ${Object.keys(patch).join(', ')}`)
} else {
  log('Jewish Days : contenu déjà présent, rien à écrire')
}

// --- Presse (§8.3) -------------------------------------------------------------

for (const item of pressMediaSeeds) {
  const projects = item.projects
    .map((slug) => projectIds.get(slug))
    .filter((id): id is number => typeof id === 'number')
  const { docs } = await payload.find({
    collection: 'press-media',
    where: { url: { equals: item.url } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const existing = docs[0]
  if (existing) {
    const fill: Record<string, unknown> = {}
    if (!existing.language) fill.language = item.language
    if (empty(existing.projects)) fill.projects = projects
    if (!existing.articleTitle) fill.articleTitle = item.articleTitle
    if (!existing.publicationDate && item.publicationDate) {
      fill.publicationDate = item.publicationDate
    }
    if (Object.keys(fill).length) {
      await payload.update({
        collection: 'press-media',
        id: existing.id,
        data: fill,
        overrideAccess: true,
      })
      log(`presse complétée : ${item.name}`)
    }
    continue
  }
  await payload.create({
    collection: 'press-media',
    data: {
      name: item.name,
      articleTitle: item.articleTitle,
      url: item.url,
      publicationDate: item.publicationDate,
      language: item.language,
      projects,
      active: true,
    },
    overrideAccess: true,
  })
  log(`presse créée : ${item.name}`)
}

// --- Rapport --------------------------------------------------------------------

if (missingPosts.length) {
  log(
    `articles absents de la base (rattachement à refaire après import) :\n  ${missingPosts.join('\n  ')}`,
  )
}
log(`rattachements à confirmer par AJM :\n  ${toConfirm.join('\n  ')}`)
log('terminé')
process.exit(0)
