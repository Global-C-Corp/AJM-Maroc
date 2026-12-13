/**
 * Seed éditorial des pages projet (mission D-06 §8) — local et previews UNIQUEMENT.
 *
 *   pnpm seed:projects
 *
 * Idempotent (upsert par slug / nom / URL) et non destructif : un champ déjà rempli par un
 * éditeur n’est jamais écrasé.
 * - 11 projets (`schemaType`, `familyLabel`) ;
 * - contenu des pages : Jewish Days mot pour mot (§8.2) et les 10 autres projets depuis le classeur
 *   AJM (`src/content/projectPages.ts`) ; case « valeur propre AJM » non cochée et relecture FR
 *   vide → pages `noindex` tant qu’AJM n’a pas validé (comportement voulu) ;
 * - partenaires cités créés s’ils manquent, inactifs, sans URL ni logo (TODO(AJM)) ;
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
import { ajmProjectPages, type ProjectPageSeed } from '@/content/projectPages'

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

// --- Contenu des pages (Jewish Days §8.2 + classeur AJM pour les 10 autres) -----

const pageSeeds: Record<string, ProjectPageSeed> = {
  'jewish-days': {
    definition: jewishDaysContent.definition,
    facts: {
      ...jewishDaysContent.facts,
      places: jewishDaysContent.facts.places.map((place) => ({ ...place })),
    },
    body: jewishDaysContent.body,
    milestones: jewishDaysContent.milestones.map((m) => ({ ...m })),
    keyFigures: jewishDaysContent.keyFigures.map((k) => ({ ...k })),
    sources: jewishDaysContent.sources.map((source) => ({ ...source })),
    partners: jewishDaysPartners.map((partner) => ({ ...partner })),
  },
  ...ajmProjectPages,
}

const empty = (value: unknown) =>
  value === null || value === undefined || value === '' || (Array.isArray(value) && !value.length)
const bodyIsEmpty = (body: unknown) =>
  !body ||
  !((body as { root?: { children?: unknown[] } }).root?.children ?? []).some((node) =>
    JSON.stringify(node).includes('"text":"'),
  )
const dayOf = (iso: string | null | undefined) => (iso ? iso.slice(0, 10) : null)
const idOf = (value: unknown) =>
  typeof value === 'object' && value !== null ? (value as { id: number }).id : (value as number)

/** Partenaire par nom : créé inactif (sans URL ni logo, TODO(AJM)) s’il manque, puis relié. */
async function partnerFor(name: string, projectId: number): Promise<number> {
  const { docs } = await payload.find({
    collection: 'partners',
    where: { name: { equals: name } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const existing = docs[0]
  if (existing) {
    const linked = (existing.projects ?? []).map(idOf)
    if (!linked.includes(projectId)) {
      await payload.update({
        collection: 'partners',
        id: existing.id,
        data: { projects: [...linked, projectId] },
        overrideAccess: true,
      })
      log(`partenaire relié : ${name}`)
    }
    return existing.id
  }
  // Inactif : absent de la section « Partenaires » de l’accueil tant qu’AJM n’a pas fourni logo
  // et catégorie ; la page projet affiche le nom et le rôle.
  const created = await payload.create({
    collection: 'partners',
    data: { name, active: false, projects: [projectId] },
    overrideAccess: true,
  })
  log(`partenaire créé (inactif, sans URL ni logo) : ${name}`)
  return created.id
}

for (const [slug, seed] of Object.entries(pageSeeds)) {
  const projectId = projectIds.get(slug)
  if (!projectId) throw new Error(`Projet ${slug} introuvable après upsert.`)
  const doc = await payload.findByID({
    collection: 'projects',
    id: projectId,
    locale: 'fr',
    fallbackLocale: false,
    depth: 0,
    overrideAccess: true,
  })

  const patch: Record<string, unknown> = {}
  if (seed.definition && empty(doc.definition)) patch.definition = seed.definition

  const seo = doc.seo ?? {}
  const seoPatch: Record<string, unknown> = {}
  if (seed.seo?.metaTitle && empty(seo.metaTitle)) seoPatch.metaTitle = seed.seo.metaTitle
  if (seed.seo?.metaDescription && empty(seo.metaDescription)) {
    seoPatch.metaDescription = seed.seo.metaDescription
  }
  if (Object.keys(seoPatch).length) patch.seo = { ...seo, ...seoPatch }

  const facts = doc.facts ?? {}
  const factsPatch: Record<string, unknown> = {}
  for (const key of ['since', 'places', 'frequency', 'audience', 'programme'] as const) {
    if (seed.facts?.[key] && empty(facts[key])) factsPatch[key] = seed.facts[key]
  }
  if (Object.keys(factsPatch).length) patch.facts = { ...facts, ...factsPatch }

  const course = doc.courseDetails ?? {}
  if (seed.courseDetails?.mode && empty(course.mode)) {
    patch.courseDetails = { ...course, mode: seed.courseDetails.mode }
  }

  if (seed.body && bodyIsEmpty(doc.body)) patch.body = seed.body

  const seedMilestones = seed.milestones ?? []
  if (seedMilestones.length && empty(doc.milestones)) {
    patch.milestones = await Promise.all(
      seedMilestones.map(async ({ postSlug, ...m }) => ({
        ...m,
        datePrecision: m.datePrecision ?? 'day',
        post: postSlug ? await postId(payload, postSlug) : null,
      })),
    )
  } else if (seedMilestones.length) {
    // Étapes déjà saisies : complète seulement le lien vers l’article s’il existe désormais.
    let changed = false
    const rows = await Promise.all(
      (doc.milestones ?? []).map(async (row) => {
        if (row.post) return row
        const match = seedMilestones.find((m) => dayOf(m.date) === dayOf(row.date))
        const id = match?.postSlug ? await postId(payload, match.postSlug) : null
        if (!id) return row
        changed = true
        return { ...row, post: id }
      }),
    )
    if (changed) patch.milestones = rows
  }

  if (seed.keyFigures?.length && empty(doc.keyFigures)) patch.keyFigures = seed.keyFigures
  if (seed.sources?.length && empty(doc.sources)) patch.sources = seed.sources

  if (seed.partners?.length) {
    const rows = []
    for (const { name, role, period } of seed.partners) {
      rows.push({ partner: await partnerFor(name, projectId), role, period })
    }
    if (empty(doc.partners)) patch.partners = rows
  }

  if (seed.relatedProjects?.length && empty(doc.relatedProjects)) {
    patch.relatedProjects = seed.relatedProjects
      .map((related) => projectIds.get(related))
      .filter((id): id is number => typeof id === 'number')
  }

  if (Object.keys(patch).length) {
    await payload.update({
      collection: 'projects',
      id: projectId,
      locale: 'fr',
      data: patch,
      overrideAccess: true,
    })
    log(`${slug} complété : ${Object.keys(patch).join(', ')}`)
  } else {
    log(`${slug} : contenu déjà présent, rien à écrire`)
  }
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
