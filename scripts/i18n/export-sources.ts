/**
 * Exporte l’instantané FR (source canonique) des contenus Payload vers
 * `content/translations/source/`, ou les textes d’une autre locale.
 *
 *   DATABASE_URL=… pnpm tsx scripts/i18n/export-sources.ts               → instantané FR
 *   DATABASE_URL=… pnpm tsx scripts/i18n/export-sources.ts --locale ar --out /tmp/ar
 *                                                                        → textes AR en base
 *
 * Lecture seule. Suppose le schéma localisé (migration `localize_display_texts` appliquée).
 * Relancé sur une base migrée, l’export FR doit être identique à `content/translations/source/`.
 */
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

import {
  lexicalSegments,
  postArrays,
  postColumns,
  projectArrays,
  projectColumns,
  siteSettingsColumns,
  type MediaEntries,
  type PartnerEntries,
  type PostEntry,
  type ProjectEntry,
} from '../../src/lib/translation/editorial'

type Row = Record<string, unknown>
type PgClient = {
  connect: () => Promise<void>
  end: () => Promise<void>
  query: (text: string, values?: unknown[]) => Promise<{ rows: Row[]; rowCount: number | null }>
}

const args = process.argv.slice(2)
const option = (name: string) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}
const locale = option('locale') ?? 'fr'
const outDir = path.resolve(option('out') ?? 'content/translations/source')

// `pg` n’est pas une dépendance directe : on le résout depuis l’adaptateur Postgres de Payload.
const require = createRequire(import.meta.url)
const pg = require(
  require.resolve('pg', { paths: [path.dirname(require.resolve('@payloadcms/db-postgres'))] }),
) as { Client: new (options: { connectionString?: string }) => PgClient }
const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()

const write = (file: string, data: unknown) => {
  const target = path.join(outDir, file)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, `${JSON.stringify(data, null, 2)}\n`)
}

type ArraySpec = { table: string; columns: Record<string, string> }

/** Tableaux localisés d’une collection : document → clé → identifiant de ligne → sous-champs. */
async function exportArrays(specs: Record<string, ArraySpec>) {
  const out = new Map<number, Record<string, Record<string, Record<string, string | null>>>>()
  for (const [key, spec] of Object.entries(specs)) {
    const mainTable = spec.table.replace(/_locales$/, '')
    const select = Object.values(spec.columns)
      .map((c) => `l."${c}"`)
      .join(', ')
    const { rows } = await client.query(
      `SELECT m.id AS row_id, m._parent_id AS doc_id, ${select}
         FROM ${mainTable} m JOIN ${spec.table} l ON l._parent_id = m.id AND l._locale = $1
        ORDER BY m._parent_id, m._order`,
      [locale],
    )
    for (const r of rows) {
      const doc = out.get(Number(r.doc_id)) ?? {}
      doc[key] ??= {}
      doc[key][String(r.row_id)] = Object.fromEntries(
        Object.entries(spec.columns).map(([k, c]) => [k, (r[c] as string | null) ?? null]),
      )
      out.set(Number(r.doc_id), doc)
    }
  }
  return out
}

// --- Publications -------------------------------------------------------------
const posts = await client.query(
  `SELECT l.*, m.id AS doc_id, m.slug FROM posts m
     JOIN posts_locales l ON l._parent_id = m.id AND l._locale = $1 ORDER BY m.id`,
  [locale],
)
const postArrayRows = await exportArrays(postArrays)
for (const row of posts.rows) {
  const id = Number(row.doc_id)
  const entry: PostEntry = {
    id,
    slug: String(row.slug),
    fields: Object.fromEntries(
      Object.entries(postColumns).map(([key, column]) => [key, row[column] ?? null]),
    ) as PostEntry['fields'],
    richContent: lexicalSegments(row.rich_content),
  }
  const arrays = postArrayRows.get(id)
  if (arrays) entry.arrays = arrays
  write(`posts/${id}.json`, entry)
}

// --- Projets ------------------------------------------------------------------
const projects = await client.query(
  `SELECT l.*, m.id AS doc_id, m.slug FROM projects m
     JOIN projects_locales l ON l._parent_id = m.id AND l._locale = $1 ORDER BY m.id`,
  [locale],
)
const projectArrayRows = await exportArrays(projectArrays)
for (const row of projects.rows) {
  const id = Number(row.doc_id)
  const entry: ProjectEntry = {
    id,
    slug: String(row.slug),
    fields: Object.fromEntries(
      Object.entries(projectColumns).map(([key, column]) => [key, row[column] ?? null]),
    ) as ProjectEntry['fields'],
    body: lexicalSegments(row.body),
    arrays: projectArrayRows.get(id) ?? {},
  }
  write(`projects/${id}.json`, entry)
}

// --- Médias, partenaires, réglages -----------------------------------------------
const media = await client.query(
  `SELECT _parent_id AS id, alt, caption FROM media_locales WHERE _locale = $1 ORDER BY _parent_id`,
  [locale],
)
write(
  'media.json',
  Object.fromEntries(
    media.rows.map((r) => [
      String(r.id),
      { alt: (r.alt as string | null) ?? null, caption: (r.caption as string | null) ?? null },
    ]),
  ) satisfies MediaEntries,
)

const partners = await client.query(
  `SELECT _parent_id AS id, name FROM partners_locales WHERE _locale = $1 ORDER BY _parent_id`,
  [locale],
)
write(
  'partners.json',
  Object.fromEntries(
    partners.rows.map((r) => [String(r.id), { name: (r.name as string | null) ?? null }]),
  ) satisfies PartnerEntries,
)

const settings = await client.query(
  `SELECT * FROM site_settings_locales WHERE _locale = $1 LIMIT 1`,
  [locale],
)
write(
  'site-settings.json',
  Object.fromEntries(
    Object.entries(siteSettingsColumns).map(([key, column]) => [
      key,
      settings.rows[0]?.[column] ?? null,
    ]),
  ),
)

await client.end()
console.log(
  `[export] ${locale} → ${path.relative(process.cwd(), outDir) || '.'} : ${posts.rowCount} publications, ${projects.rowCount} projets, ${media.rowCount} médias, ${partners.rowCount} partenaires`,
)
