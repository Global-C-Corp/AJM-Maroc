import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * D1 — slugs définitifs de quatre projets (deviennent les `@id` JSON-LD, immuables ensuite).
 * Migration de données idempotente : ne renomme que si l’ancien slug existe et que le nouveau
 * est libre (aucun doublon, aucune erreur si le seed a déjà créé le nouveau slug).
 * Les anciens slugs n’ont jamais été publiés comme pages : pas de redirection.
 */
const renames: ReadonlyArray<readonly [from: string, to: string]> = [
  ['cooperation-projets-educatifs', 'projets-educatifs'],
  ['cooperation-academique-internationale', 'cooperation-academique'],
  ['production-spectacles', 'spectacles'],
  ['celebration-fetes-juives', 'fetes-juives'],
]

export async function up({ db }: MigrateUpArgs): Promise<void> {
  for (const [from, to] of renames) {
    await db.execute(sql`
      UPDATE "projects" SET "slug" = ${to}
      WHERE "slug" = ${from}
        AND NOT EXISTS (SELECT 1 FROM "projects" WHERE "slug" = ${to})
    `)
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const [from, to] of renames) {
    await db.execute(sql`
      UPDATE "projects" SET "slug" = ${from}
      WHERE "slug" = ${to}
        AND NOT EXISTS (SELECT 1 FROM "projects" WHERE "slug" = ${from})
    `)
  }
}
