import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_milestones_date_precision" AS ENUM('day', 'month', 'year');
  ALTER TABLE "projects_milestones" ADD COLUMN "date_precision" "enum_projects_milestones_date_precision" DEFAULT 'day';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_milestones" DROP COLUMN "date_precision";
  DROP TYPE "public"."enum_projects_milestones_date_precision";`)
}
