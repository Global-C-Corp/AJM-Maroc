import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts_attachments" ALTER COLUMN "file_id" DROP NOT NULL;
  ALTER TABLE "_posts_v_version_attachments" ALTER COLUMN "file_id" DROP NOT NULL;
  ALTER TABLE "projects_attachments" ALTER COLUMN "file_id" DROP NOT NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // Lignes sans fichier (PDF supprimé, cité par une ancienne version d’article) : invalides
  // avec la contrainte rétablie, supprimées d’abord (libellés localisés en cascade).
  await db.execute(sql`
   DELETE FROM "posts_attachments" WHERE "file_id" IS NULL;
  DELETE FROM "_posts_v_version_attachments" WHERE "file_id" IS NULL;
  DELETE FROM "projects_attachments" WHERE "file_id" IS NULL;
  ALTER TABLE "posts_attachments" ALTER COLUMN "file_id" SET NOT NULL;
  ALTER TABLE "_posts_v_version_attachments" ALTER COLUMN "file_id" SET NOT NULL;
  ALTER TABLE "projects_attachments" ALTER COLUMN "file_id" SET NOT NULL;`)
}
