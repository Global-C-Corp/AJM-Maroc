import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_partners_category" AS ENUM('institution', 'university', 'foundation', 'community', 'other');
  ALTER TYPE "public"."enum_projects_icon" ADD VALUE 'passport-globe' BEFORE 'airport-plane';
  ALTER TYPE "public"."enum_projects_icon" ADD VALUE 'megaphone-1' BEFORE 'airport-plane';
  ALTER TYPE "public"."enum_projects_icon" ADD VALUE 'tickets' BEFORE 'airport-plane';
  ALTER TYPE "public"."enum_projects_icon" ADD VALUE 'screwdriver-wrench' BEFORE 'airport-plane';
  ALTER TYPE "public"."enum_projects_icon" ADD VALUE 'calendar-mark' BEFORE 'airport-plane';
  ALTER TABLE "projects" ADD COLUMN "short_name" varchar;
  ALTER TABLE "partners" ADD COLUMN "category" "enum_partners_category";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects" ALTER COLUMN "icon" SET DATA TYPE text;
  DROP TYPE "public"."enum_projects_icon";
  CREATE TYPE "public"."enum_projects_icon" AS ENUM('airport-plane', 'presentation', 'music-note-circle', 'earth-1', 'graduation-cap', 'school', 'book-reading', 'watchtower-castle', 'theater-mask', 'dictionary-language-book', 'party-popper', 'user-collaborate-group', 'film');
  ALTER TABLE "projects" ALTER COLUMN "icon" SET DATA TYPE "public"."enum_projects_icon" USING "icon"::"public"."enum_projects_icon";
  ALTER TABLE "projects" DROP COLUMN "short_name";
  ALTER TABLE "partners" DROP COLUMN "category";
  DROP TYPE "public"."enum_partners_category";`)
}
