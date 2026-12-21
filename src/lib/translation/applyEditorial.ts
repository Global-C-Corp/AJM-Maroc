/**
 * Écriture des traductions éditoriales AR / HE versionnées dans `content/translations/`.
 *
 * Utilisé par la migration de contenu (déploiement) et vérifiable sur une copie locale de la
 * base. Règles :
 * - le français n’est jamais modifié ; l’anglais non plus ;
 * - un document dont le FR en base diffère de l’instantané `source/` est ignoré (journalisé) ;
 * - une traduction incohérente (segment manquant, balise `<x>` différente, champ vide alors que
 *   le FR est rempli, ou l’inverse) n’est pas écrite ;
 * - écritures SQL ciblées sur les lignes `ar` / `he` : aucun hook, donc aucun job de traduction
 *   relancé et aucune version créée ;
 * - statuts : à jour, sans erreur, traduits et relus à la date d’application ; `reviewedBy`
 *   reste vide (aucun relecteur inventé) ; le drapeau `manual` n’est pas modifié.
 */
import fs from 'node:fs'
import path from 'node:path'

import { sql } from '@payloadcms/db-postgres'
import type { Payload, PayloadRequest } from 'payload'

import {
  buildTranslatedLexical,
  editorialLocales,
  fieldProblem,
  lexicalSegments,
  postArrays,
  postColumns,
  projectArrays,
  projectColumns,
  segmentProblems,
  siteSettingsColumns,
  type EditorialLocale,
  type MediaEntries,
  type PartnerEntries,
  type PostEntry,
  type ProjectEntry,
  type SiteSettingsEntry,
} from './editorial'
import { sourceHash, translatableSnapshot } from './hash'
import { isLexicalState } from './lexical'

type Row = Record<string, unknown>
type Query = ReturnType<typeof sql>
export type EditorialDb = {
  execute: (query: Query) => Promise<{ rows: Row[]; rowCount?: number | null }>
}

type Arrays = Record<string, { table: string; columns: Record<string, string> }>
type ArrayValues = Partial<Record<string, Record<string, Record<string, string | null>>>>

export type EditorialReport = {
  written: string[]
  skipped: Array<{ doc: string; reasons: string[] }>
}

export const translationsDir = (cwd = process.cwd()) => path.join(cwd, 'content', 'translations')

function readJson<T>(dir: string, ...parts: string[]): T {
  return JSON.parse(fs.readFileSync(path.join(dir, ...parts), 'utf8')) as T
}

export function listEntryIds(dir: string, kind: 'posts' | 'projects'): number[] {
  return fs
    .readdirSync(path.join(dir, 'source', kind))
    .filter((file) => file.endsWith('.json'))
    .map((file) => Number(file.slice(0, -5)))
    .sort((a, b) => a - b)
}

/** Identifiant SQL : uniquement des noms de tables / colonnes constants de ce module. */
const ident = (name: string) => sql.raw(`"${name.replace(/"/g, '')}"`)
const jsonb = (value: unknown) => sql`${JSON.stringify(value)}::jsonb`
const isQuery = (value: unknown): value is Query =>
  typeof value === 'object' && value !== null && 'queryChunks' in value
const same = (a: unknown, b: unknown) => (a ?? null) === (b ?? null)

async function select(db: EditorialDb, query: Query): Promise<Row[]> {
  return (await db.execute(query)).rows
}

/** Met à jour la ligne de la locale ou la crée si elle manque. */
async function upsertLocale(
  db: EditorialDb,
  table: string,
  parentId: number | string,
  locale: EditorialLocale,
  values: Record<string, unknown>,
): Promise<void> {
  const entries = Object.entries(values)
  if (!entries.length) return
  const value = (v: unknown) => (isQuery(v) ? v : sql`${v ?? null}`)
  const set = sql.join(
    entries.map(([column, v]) => sql`${ident(column)} = ${value(v)}`),
    sql`, `,
  )
  const result = await db.execute(
    sql`UPDATE ${ident(table)} SET ${set} WHERE "_parent_id" = ${parentId} AND "_locale" = ${locale}`,
  )
  if ((result.rowCount ?? 0) > 0) return
  const columns = sql.join(
    [...entries.map(([column]) => ident(column)), sql.raw('"_locale"'), sql.raw('"_parent_id"')],
    sql`, `,
  )
  const inserted = sql.join(
    [...entries.map(([, v]) => value(v)), sql`${locale}`, sql`${parentId}`],
    sql`, `,
  )
  await db.execute(sql`INSERT INTO ${ident(table)} (${columns}) VALUES (${inserted})`)
}

async function frRow(
  db: EditorialDb,
  table: string,
  parentId: number,
  columns: string[],
): Promise<Row | undefined> {
  const cols = sql.join(columns.map(ident), sql`, `)
  const [row] = await select(
    db,
    sql`SELECT ${cols} FROM ${ident(table)} WHERE "_parent_id" = ${parentId} AND "_locale" = 'fr'`,
  )
  return row
}

/** Lignes FR des tableaux d’un document : identifiant de ligne → sous-champs. */
async function frArrays(db: EditorialDb, arrays: Arrays, docId: number): Promise<ArrayValues> {
  const out: ArrayValues = {}
  for (const [key, { table, columns }] of Object.entries(arrays)) {
    const base = table.replace(/_locales$/, '')
    const cols = sql.join(
      Object.values(columns).map((c) => sql`l.${ident(c)}`),
      sql`, `,
    )
    const rows = await select(
      db,
      sql`SELECT l."_parent_id" AS "rowId", ${cols} FROM ${ident(table)} l
        JOIN ${ident(base)} r ON r."id" = l."_parent_id"
        WHERE r."_parent_id" = ${docId} AND l."_locale" = 'fr'`,
    )
    if (!rows.length) continue
    out[key] = Object.fromEntries(
      rows.map((row) => [
        String(row.rowId),
        Object.fromEntries(
          Object.entries(columns).map(([k, c]) => [k, (row[c] as string | null) ?? null]),
        ),
      ]),
    )
  }
  return out
}

function arrayDrift(arrays: Arrays, db: ArrayValues, snapshot: ArrayValues): string[] {
  const drift: string[] = []
  for (const [key, { columns }] of Object.entries(arrays)) {
    const a = db[key] ?? {}
    const b = snapshot[key] ?? {}
    const ids = new Set([...Object.keys(a), ...Object.keys(b)])
    for (const rowId of ids)
      for (const k of Object.keys(columns))
        if (!same(a[rowId]?.[k], b[rowId]?.[k])) drift.push(`${key}[${rowId}].${k}`)
  }
  return drift
}

function arrayProblems(arrays: Arrays, source: ArrayValues, target: ArrayValues): string[] {
  const problems: string[] = []
  for (const [key, { columns }] of Object.entries(arrays))
    for (const [rowId, row] of Object.entries(source[key] ?? {}))
      for (const k of Object.keys(columns)) {
        const problem = fieldProblem(
          `${key}[${rowId}].${k}`,
          row[k] ?? null,
          target[key]?.[rowId]?.[k] ?? null,
        )
        if (problem) problems.push(problem)
      }
  return problems
}

async function writeArrays(
  db: EditorialDb,
  arrays: Arrays,
  source: ArrayValues,
  target: ArrayValues,
  locale: EditorialLocale,
): Promise<void> {
  for (const [key, { table, columns }] of Object.entries(arrays))
    for (const rowId of Object.keys(source[key] ?? {})) {
      const values = Object.fromEntries(
        Object.entries(columns).map(([k, c]) => [c, target[key]?.[rowId]?.[k] ?? null]),
      )
      await upsertLocale(db, table, rowId, locale, values)
    }
}

const statusColumns = (locale: EditorialLocale, now: string, reviewed: boolean) => ({
  [`translations_${locale}_status`]: 'up-to-date',
  [`translations_${locale}_translated_at`]: now,
  [`translations_${locale}_error`]: null,
  ...(reviewed
    ? {
        [`translations_${locale}_reviewed_at`]: now,
        [`translations_${locale}_reviewed_by_id`]: null,
      }
    : {}),
})

async function updateRow(db: EditorialDb, table: string, id: number, values: Row): Promise<void> {
  const set = sql.join(
    Object.entries(values).map(([column, v]) => sql`${ident(column)} = ${v ?? null}`),
    sql`, `,
  )
  await db.execute(sql`UPDATE ${ident(table)} SET ${set} WHERE "id" = ${id}`)
}

/** Empreinte du FR actuel, calculée comme le hook de traduction (lecture Local API). */
async function currentHash(
  payload: Payload,
  collection: 'posts' | 'projects' | 'media',
  id: number,
  req?: PayloadRequest,
): Promise<string> {
  const doc = await payload.findByID({
    collection,
    id,
    locale: 'fr',
    fallbackLocale: false,
    depth: 0,
    draft: false,
    overrideAccess: true,
    req,
  })
  return sourceHash(collection, translatableSnapshot(collection, doc))
}

type Kind = 'posts' | 'projects'

async function applyDocuments(kind: Kind, ctx: Context): Promise<void> {
  const { db, dir, now, payload, req, report } = ctx
  const columns: Record<string, string> = kind === 'posts' ? postColumns : projectColumns
  const arrays: Arrays = kind === 'posts' ? postArrays : projectArrays
  const richKey = kind === 'posts' ? 'richContent' : 'body'
  const richColumn = kind === 'posts' ? 'rich_content' : 'body'
  const localesTable = `${kind}_locales`

  for (const docId of listEntryIds(dir, kind)) {
    const label = `${kind}/${docId}`
    const source = readJson<PostEntry & ProjectEntry>(dir, 'source', kind, `${docId}.json`)
    const fr = await frRow(db, localesTable, docId, [...Object.values(columns), richColumn])
    if (!fr) {
      report.skipped.push({ doc: label, reasons: ['ligne FR absente'] })
      continue
    }
    const sourceArrays = (source.arrays ?? {}) as ArrayValues
    const drift = Object.entries(columns)
      .filter(([key, column]) => !same(fr[column], (source.fields as Row)[key]))
      .map(([key]) => key)
    if (JSON.stringify(lexicalSegments(fr[richColumn])) !== JSON.stringify(source[richKey] ?? []))
      drift.push(richKey)
    drift.push(...arrayDrift(arrays, await frArrays(db, arrays, docId), sourceArrays))
    if (drift.length) {
      report.skipped.push({
        doc: label,
        reasons: [`FR modifié depuis l’instantané : ${drift.join(', ')}`],
      })
      continue
    }

    for (const locale of editorialLocales) {
      const target = readJson<PostEntry & ProjectEntry>(dir, locale, kind, `${docId}.json`)
      const targetArrays = (target.arrays ?? {}) as ArrayValues
      const problems = [
        ...Object.keys(columns)
          .map((key) =>
            fieldProblem(
              key,
              (source.fields as Row)[key] as string | null,
              (target.fields as Row)[key] as string | null,
            ),
          )
          .filter((p): p is string => Boolean(p)),
        ...segmentProblems(source[richKey] ?? [], target[richKey] ?? []),
        ...arrayProblems(arrays, sourceArrays, targetArrays),
      ]
      if (problems.length) {
        report.skipped.push({ doc: `${label} (${locale})`, reasons: problems })
        continue
      }
      const rich = fr[richColumn]
      const values: Record<string, unknown> = Object.fromEntries(
        Object.entries(columns).map(([key, column]) => [
          column,
          (target.fields as Row)[key] ?? null,
        ]),
      )
      values[richColumn] = isLexicalState(rich)
        ? jsonb(buildTranslatedLexical(rich, target[richKey] ?? [], 'rtl'))
        : null
      if (kind === 'projects') {
        values.review_reviewed_at = now
        values.review_reviewed_by_id = null
      }
      await upsertLocale(db, localesTable, docId, locale, values)
      await writeArrays(db, arrays, sourceArrays, targetArrays, locale)
      await updateRow(db, kind, docId, statusColumns(locale, now, kind === 'posts'))
      report.written.push(`${label} (${locale})`)
    }
    await updateRow(db, kind, docId, {
      translation_source_hash: await currentHash(payload, kind, docId, req),
    })
  }
}

async function applyMedia(ctx: Context): Promise<void> {
  const { db, dir, now, payload, req, report } = ctx
  const source = readJson<MediaEntries>(dir, 'source', 'media.json')
  const targets = Object.fromEntries(
    editorialLocales.map((l) => [l, readJson<MediaEntries>(dir, l, 'media.json')]),
  ) as Record<EditorialLocale, MediaEntries>
  for (const [key, fr] of Object.entries(source)) {
    const id = Number(key)
    const row = await frRow(db, 'media_locales', id, ['alt', 'caption'])
    if (!row || !same(row.alt, fr.alt) || !same(row.caption, fr.caption)) {
      report.skipped.push({
        doc: `media/${id}`,
        reasons: ['FR modifié depuis l’instantané (alt / légende)'],
      })
      continue
    }
    for (const locale of editorialLocales) {
      const t = targets[locale][key]
      const problems = [
        fieldProblem('alt', fr.alt, t?.alt ?? null),
        fieldProblem('caption', fr.caption, t?.caption ?? null),
      ].filter((p): p is string => Boolean(p))
      if (problems.length) {
        report.skipped.push({ doc: `media/${id} (${locale})`, reasons: problems })
        continue
      }
      await upsertLocale(db, 'media_locales', id, locale, { alt: t.alt, caption: t.caption })
      await updateRow(db, 'media', id, statusColumns(locale, now, false))
      report.written.push(`media/${id} (${locale})`)
    }
    await updateRow(db, 'media', id, {
      translation_source_hash: await currentHash(payload, 'media', id, req),
    })
  }
}

async function applyPartners(ctx: Context): Promise<void> {
  const { db, dir, report } = ctx
  const source = readJson<PartnerEntries>(dir, 'source', 'partners.json')
  for (const locale of editorialLocales) {
    const target = readJson<PartnerEntries>(dir, locale, 'partners.json')
    for (const [key, fr] of Object.entries(source)) {
      const id = Number(key)
      const row = await frRow(db, 'partners_locales', id, ['name'])
      if (!row || !same(row.name, fr.name)) {
        report.skipped.push({
          doc: `partners/${id} (${locale})`,
          reasons: ['FR modifié depuis l’instantané'],
        })
        continue
      }
      const problem = fieldProblem('name', fr.name, target[key]?.name ?? null)
      if (problem) {
        report.skipped.push({ doc: `partners/${id} (${locale})`, reasons: [problem] })
        continue
      }
      await upsertLocale(db, 'partners_locales', id, locale, { name: target[key].name })
      report.written.push(`partners/${id} (${locale})`)
    }
  }
}

async function applySiteSettings(ctx: Context): Promise<void> {
  const { db, dir, report } = ctx
  const [settings] = await select(db, sql`SELECT "id" FROM "site_settings" ORDER BY "id" LIMIT 1`)
  if (!settings) return
  const id = Number(settings.id)
  const source = readJson<SiteSettingsEntry>(dir, 'source', 'site-settings.json')
  const fr = await frRow(db, 'site_settings_locales', id, Object.values(siteSettingsColumns))
  const drift = Object.entries(siteSettingsColumns).filter(
    ([k, c]) => !same(fr?.[c], source[k as keyof SiteSettingsEntry]),
  )
  if (!fr || drift.length) {
    report.skipped.push({ doc: 'site-settings', reasons: ['FR modifié depuis l’instantané'] })
    return
  }
  for (const locale of editorialLocales) {
    const target = readJson<SiteSettingsEntry>(dir, locale, 'site-settings.json')
    const problems = Object.keys(siteSettingsColumns)
      .map((k) =>
        fieldProblem(k, source[k as keyof SiteSettingsEntry], target[k as keyof SiteSettingsEntry]),
      )
      .filter((p): p is string => Boolean(p))
    if (problems.length) {
      report.skipped.push({ doc: `site-settings (${locale})`, reasons: problems })
      continue
    }
    await upsertLocale(
      db,
      'site_settings_locales',
      id,
      locale,
      Object.fromEntries(
        Object.entries(siteSettingsColumns).map(([k, c]) => [
          c,
          target[k as keyof SiteSettingsEntry],
        ]),
      ),
    )
    report.written.push(`site-settings (${locale})`)
  }
}

type Context = {
  db: EditorialDb
  dir: string
  now: string
  payload: Payload
  req?: PayloadRequest
  report: EditorialReport
}

/** Applique toutes les traductions AR / HE versionnées. */
export async function applyEditorialTranslations({
  db,
  payload,
  req,
  dir = translationsDir(),
  now = new Date().toISOString(),
}: {
  db: EditorialDb
  payload: Payload
  req?: PayloadRequest
  dir?: string
  now?: string
}): Promise<EditorialReport> {
  const ctx: Context = { db, dir, now, payload, req, report: { written: [], skipped: [] } }
  await applyMedia(ctx)
  await applyPartners(ctx)
  await applySiteSettings(ctx)
  await applyDocuments('posts', ctx)
  await applyDocuments('projects', ctx)
  return ctx.report
}
