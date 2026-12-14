/**
 * Fixtures e2e des documents PDF — BASE LOCALE DE TEST UNIQUEMENT.
 *
 *   pnpm payload run tests/e2e/fixtures/documents.ts -- setup
 *   pnpm payload run tests/e2e/fixtures/documents.ts -- teardown
 *
 * PDF générés par `pdf-lib` (≈ 50 ko et 6 Mo), titres « Fixture … » : aucun document réel.
 * Ils sont joints au projet `madem` et à ses articles de démonstration, puis retirés au
 * `teardown` (les tableaux `attachments` doivent être vides avant `setup`).
 * - madem : 2 documents (A lié à l’article 1, B lié à l’article 3) ; vignette sur A seulement ;
 *   les étapes 2018 et 2016 de la chronologie pointent vers ces articles (liens PDF des étapes) ;
 * - article 2 : 3 documents joints directement (A, B, C) ;
 * - projet sans document : `projets-educatifs` (inchangé) ;
 * - avec `E2E_ADMIN_PASSWORD` : compte rédacteur `E2E_ADMIN_EMAIL` pour les tests de l’admin
 *   (mot de passe fourni par l’environnement, jamais écrit dans le dépôt), supprimé au teardown.
 */
import sharp from 'sharp'
import { getPayload, type Payload } from 'payload'

import config from '@payload-config'

import { assertDisposableDatabase } from '../../helpers/db'
import { makeTestPdf } from '../../helpers/pdf'

assertDisposableDatabase('Fixtures documents')

export const FIXTURE_PREFIX = 'ajm-fixture-e2e-'
export const FIXTURES = {
  project: 'madem',
  emptyProject: 'projets-educatifs',
  a: `${FIXTURE_PREFIX}brochure-2018.pdf`,
  b: `${FIXTURE_PREFIX}programme-2016.pdf`,
  c: `${FIXTURE_PREFIX}rapport-2019.pdf`,
} as const

export const E2E_ADMIN_EMAIL = 'e2e-documents@example.test'

const context = { skipTranslation: true }
const mode = process.argv.at(-1)

async function madem(payload: Payload) {
  const { docs } = await payload.find({
    collection: 'projects',
    where: { slug: { equals: FIXTURES.project } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  const project = docs[0]
  if (!project) throw new Error('Projet madem absent : lancer le seed local.')
  const posts = await payload.find({
    collection: 'posts',
    where: { and: [{ project: { equals: project.id } }, { status: { equals: 'published' } }] },
    sort: 'id',
    depth: 0,
    limit: 3,
    overrideAccess: true,
  })
  if (posts.docs.length < 3) throw new Error('Il faut 3 articles publiés dans madem.')
  return { project, posts: posts.docs }
}

/** Étapes de la chronologie : `post` mis à jour selon l’année de l’étape (autres champs gardés). */
function milestonesWith(
  milestones: Array<{ date: string; post?: unknown }> | null | undefined,
  postFor: (year: string, current: unknown) => unknown,
) {
  return (milestones ?? []).map((m) => ({ ...m, post: postFor(m.date.slice(0, 4), m.post) }))
}

/** Médias des fixtures : PDF (nom public) et vignettes (nom de fichier), PDF d’abord. */
async function fixtureMedia(payload: Payload) {
  const { docs } = await payload.find({
    collection: 'media',
    where: {
      or: [{ publicFilename: { like: FIXTURE_PREFIX } }, { filename: { like: FIXTURE_PREFIX } }],
    },
    select: { publicFilename: true },
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
  })
  return docs.sort((a, b) => Number(Boolean(b.publicFilename)) - Number(Boolean(a.publicFilename)))
}

/** Retire seulement les lignes qui joignent un PDF des fixtures (les autres restent). */
function withoutFixtureRows(rows: unknown, ids: Set<number>) {
  return ((rows ?? []) as Array<{ file?: unknown }>).filter((row) => {
    const file =
      typeof row.file === 'object' && row.file ? (row.file as { id: number }).id : row.file
    return typeof file !== 'number' || !ids.has(file)
  })
}

async function teardown(payload: Payload) {
  const { project, posts } = await madem(payload)
  const fixturePosts = new Set(posts.map((post) => post.id))
  const media = await fixtureMedia(payload)
  const ids = new Set(media.map((doc) => doc.id))
  await payload.update({
    collection: 'projects',
    id: project.id,
    data: {
      attachments: withoutFixtureRows(project.attachments, ids),
      // La mise en place a relié l’étape 2018 à un article de démonstration : lien retiré.
      milestones: milestonesWith(project.milestones, (_, current) =>
        typeof current === 'number' && fixturePosts.has(current) ? null : current,
      ),
    } as never,
    overrideAccess: true,
    context,
  })
  for (const post of posts) {
    await payload.update({
      collection: 'posts',
      id: post.id,
      data: { attachments: withoutFixtureRows(post.attachments, ids) } as never,
      overrideAccess: true,
      context,
    })
  }
  for (const doc of media) {
    await payload
      .delete({ collection: 'media', id: doc.id, overrideAccess: true, context })
      // Vignette déjà supprimée avec son PDF.
      .catch(() => undefined)
  }
  await payload.delete({
    collection: 'users',
    where: { email: { equals: E2E_ADMIN_EMAIL } },
    overrideAccess: true,
    context,
  })
}

async function createPdf(payload: Payload, publicFilename: string, targetBytes: number, data = {}) {
  const buffer = await makeTestPdf({ title: `Fixture ${publicFilename}`, targetBytes })
  return payload.create({
    collection: 'media',
    data: { publicFilename, ...data },
    file: { data: buffer, mimetype: 'application/pdf', name: publicFilename, size: buffer.length },
    overrideAccess: true,
    context,
  })
}

async function setup(payload: Payload) {
  await teardown(payload)
  const { project, posts } = await madem(payload)

  const cover = await sharp({
    create: { width: 480, height: 679, channels: 3, background: '#ffffff' },
  })
    .composite([
      {
        input: Buffer.from(
          '<svg width="480" height="679"><rect width="480" height="200" fill="#0f38be"/></svg>',
        ),
      },
    ])
    .webp({ quality: 82 })
    .toBuffer()
  const thumbnail = await payload.create({
    collection: 'media',
    locale: 'fr',
    data: { alt: `Page de couverture : ${FIXTURES.a}` },
    file: {
      data: cover,
      mimetype: 'image/webp',
      name: `${FIXTURES.a.replace(/\.pdf$/, '')}-vignette.webp`,
      size: cover.length,
    },
    overrideAccess: true,
    context,
  })

  const a = await createPdf(payload, FIXTURES.a, 50_000, { thumbnail: thumbnail.id })
  // Marquée comme vignette générée de A : supprimée avec A au démontage.
  await payload.update({
    collection: 'media',
    id: thumbnail.id,
    data: { generatedFor: a.id },
    overrideAccess: true,
    context,
  })
  const b = await createPdf(payload, FIXTURES.b, 6_000_000)
  const c = await createPdf(payload, FIXTURES.c, 50_000, { searchVisibility: 'noindex' })

  const row = (
    file: number,
    title: string,
    documentType: 'brochure' | 'programme' | 'rapport',
    date: string,
    extra: Record<string, unknown> = {},
  ) => ({
    file,
    title,
    documentType,
    date,
    language: 'fr' as const,
    description: 'Fixture de test générée par le code des tests.',
    ...extra,
  })

  await payload.update({
    collection: 'projects',
    id: project.id,
    locale: 'fr',
    data: {
      attachments: [
        row(a.id, 'Fixture A — brochure', 'brochure', '2018-06-01T12:00:00.000Z', {
          relatedPost: posts[0].id,
        }),
        row(b.id, 'Fixture B — programme', 'programme', '2016-06-01T12:00:00.000Z', {
          relatedPost: posts[2].id,
        }),
      ],
      milestones: milestonesWith(project.milestones, (year, current) =>
        year === '2018' ? posts[0].id : year === '2016' ? posts[2].id : current,
      ),
    } as never,
    overrideAccess: true,
    context,
  })
  await payload.update({
    collection: 'posts',
    id: posts[1].id,
    locale: 'fr',
    data: {
      attachments: [
        row(a.id, 'Fixture A — brochure', 'brochure', '2018-06-01T12:00:00.000Z'),
        row(b.id, 'Fixture B — programme', 'programme', '2016-06-01T12:00:00.000Z'),
        row(c.id, 'Fixture C — rapport', 'rapport', '2019-03-01T12:00:00.000Z'),
      ],
    },
    overrideAccess: true,
    context,
  })
  const password = process.env.E2E_ADMIN_PASSWORD
  if (password) {
    await payload.create({
      collection: 'users',
      data: { email: E2E_ADMIN_EMAIL, password, name: 'Rédacteur e2e', role: 'editor' },
      overrideAccess: true,
      context,
    })
  }
  payload.logger.info(
    `[fixtures documents] madem : A, B ; articles ${posts.map((p) => p.slug).join(', ')}` +
      (password ? ` ; compte ${E2E_ADMIN_EMAIL}` : ''),
  )
}

const payload = await getPayload({ config })
if (mode === 'setup') await setup(payload)
else if (mode === 'teardown') await teardown(payload)
else throw new Error('Usage : … documents.ts -- setup | teardown')
process.exit(0)
