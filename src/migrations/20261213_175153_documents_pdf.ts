import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_posts_attachments_document_type" AS ENUM('brochure', 'programme', 'rapport', 'invitation', 'presse', 'autre');
  CREATE TYPE "public"."enum_posts_attachments_language" AS ENUM('fr', 'en', 'ar', 'he');
  CREATE TYPE "public"."enum__posts_v_version_attachments_document_type" AS ENUM('brochure', 'programme', 'rapport', 'invitation', 'presse', 'autre');
  CREATE TYPE "public"."enum__posts_v_version_attachments_language" AS ENUM('fr', 'en', 'ar', 'he');
  CREATE TYPE "public"."enum_projects_attachments_document_type" AS ENUM('brochure', 'programme', 'rapport', 'invitation', 'presse', 'autre');
  CREATE TYPE "public"."enum_projects_attachments_language" AS ENUM('fr', 'en', 'ar', 'he');
  CREATE TYPE "public"."enum_media_search_visibility" AS ENUM('index', 'noindex', 'canonical-to-page');
  CREATE TABLE "posts_attachments" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"file_id" integer NOT NULL,
  	"document_type" "enum_posts_attachments_document_type" DEFAULT 'brochure' NOT NULL,
  	"date" timestamp(3) with time zone,
  	"language" "enum_posts_attachments_language" DEFAULT 'fr' NOT NULL
  );
  
  CREATE TABLE "posts_attachments_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_posts_v_version_attachments" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"file_id" integer NOT NULL,
  	"document_type" "enum__posts_v_version_attachments_document_type" DEFAULT 'brochure' NOT NULL,
  	"date" timestamp(3) with time zone,
  	"language" "enum__posts_v_version_attachments_language" DEFAULT 'fr' NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_posts_v_version_attachments_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "projects_attachments" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"file_id" integer NOT NULL,
  	"document_type" "enum_projects_attachments_document_type" DEFAULT 'brochure' NOT NULL,
  	"date" timestamp(3) with time zone,
  	"language" "enum_projects_attachments_language" DEFAULT 'fr' NOT NULL,
  	"related_post_id" integer
  );
  
  CREATE TABLE "projects_attachments_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "media_previous_public_filenames" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar
  );
  
  CREATE TABLE "media_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer,
  	"posts_id" integer
  );
  
  ALTER TABLE "media_locales" ALTER COLUMN "alt" DROP NOT NULL;
  ALTER TABLE "media" ADD COLUMN "public_filename" varchar;
  ALTER TABLE "media" ADD COLUMN "search_visibility" "enum_media_search_visibility" DEFAULT 'index';
  ALTER TABLE "media" ADD COLUMN "thumbnail_id" integer;
  ALTER TABLE "posts_attachments" ADD CONSTRAINT "posts_attachments_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts_attachments" ADD CONSTRAINT "posts_attachments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "posts_attachments_locales" ADD CONSTRAINT "posts_attachments_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_attachments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_version_attachments" ADD CONSTRAINT "_posts_v_version_attachments_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v_version_attachments" ADD CONSTRAINT "_posts_v_version_attachments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_version_attachments_locales" ADD CONSTRAINT "_posts_v_version_attachments_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v_version_attachments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_attachments" ADD CONSTRAINT "projects_attachments_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_attachments" ADD CONSTRAINT "projects_attachments_related_post_id_posts_id_fk" FOREIGN KEY ("related_post_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_attachments" ADD CONSTRAINT "projects_attachments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_attachments_locales" ADD CONSTRAINT "projects_attachments_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_attachments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_previous_public_filenames" ADD CONSTRAINT "media_previous_public_filenames_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_rels" ADD CONSTRAINT "media_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "posts_attachments_order_idx" ON "posts_attachments" USING btree ("_order");
  CREATE INDEX "posts_attachments_parent_id_idx" ON "posts_attachments" USING btree ("_parent_id");
  CREATE INDEX "posts_attachments_file_idx" ON "posts_attachments" USING btree ("file_id");
  CREATE UNIQUE INDEX "posts_attachments_locales_locale_parent_id_unique" ON "posts_attachments_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "posts_attachments_locales_parent_id_idx" ON "posts_attachments_locales" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_version_attachments_order_idx" ON "_posts_v_version_attachments" USING btree ("_order");
  CREATE INDEX "_posts_v_version_attachments_parent_id_idx" ON "_posts_v_version_attachments" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_version_attachments_file_idx" ON "_posts_v_version_attachments" USING btree ("file_id");
  CREATE UNIQUE INDEX "_posts_v_version_attachments_locales_locale_parent_id_unique" ON "_posts_v_version_attachments_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_posts_v_version_attachments_locales_parent_id_idx" ON "_posts_v_version_attachments_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_attachments_order_idx" ON "projects_attachments" USING btree ("_order");
  CREATE INDEX "projects_attachments_parent_id_idx" ON "projects_attachments" USING btree ("_parent_id");
  CREATE INDEX "projects_attachments_file_idx" ON "projects_attachments" USING btree ("file_id");
  CREATE INDEX "projects_attachments_related_post_idx" ON "projects_attachments" USING btree ("related_post_id");
  CREATE UNIQUE INDEX "projects_attachments_locales_locale_parent_id_unique" ON "projects_attachments_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_attachments_locales_parent_id_idx" ON "projects_attachments_locales" USING btree ("_parent_id");
  CREATE INDEX "media_previous_public_filenames_order_idx" ON "media_previous_public_filenames" USING btree ("_order");
  CREATE INDEX "media_previous_public_filenames_parent_id_idx" ON "media_previous_public_filenames" USING btree ("_parent_id");
  CREATE INDEX "media_rels_order_idx" ON "media_rels" USING btree ("order");
  CREATE INDEX "media_rels_parent_idx" ON "media_rels" USING btree ("parent_id");
  CREATE INDEX "media_rels_path_idx" ON "media_rels" USING btree ("path");
  CREATE INDEX "media_rels_projects_id_idx" ON "media_rels" USING btree ("projects_id");
  CREATE INDEX "media_rels_posts_id_idx" ON "media_rels" USING btree ("posts_id");
  ALTER TABLE "media" ADD CONSTRAINT "media_thumbnail_id_media_id_fk" FOREIGN KEY ("thumbnail_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "media_public_filename_idx" ON "media" USING btree ("public_filename");
  CREATE INDEX "media_thumbnail_idx" ON "media" USING btree ("thumbnail_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "posts_attachments" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "posts_attachments_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_version_attachments" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_version_attachments_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_attachments" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_attachments_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "media_previous_public_filenames" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "media_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "posts_attachments" CASCADE;
  DROP TABLE "posts_attachments_locales" CASCADE;
  DROP TABLE "_posts_v_version_attachments" CASCADE;
  DROP TABLE "_posts_v_version_attachments_locales" CASCADE;
  DROP TABLE "projects_attachments" CASCADE;
  DROP TABLE "projects_attachments_locales" CASCADE;
  DROP TABLE "media_previous_public_filenames" CASCADE;
  DROP TABLE "media_rels" CASCADE;
  ALTER TABLE "media" DROP CONSTRAINT "media_thumbnail_id_media_id_fk";
  
  DROP INDEX "media_public_filename_idx";
  DROP INDEX "media_thumbnail_idx";
  -- Retour arrière avec des données : un PDF n’a pas de texte alternatif (NULL).
  UPDATE "media_locales" SET "alt" = '' WHERE "alt" IS NULL;
  ALTER TABLE "media_locales" ALTER COLUMN "alt" SET NOT NULL;
  ALTER TABLE "media" DROP COLUMN "public_filename";
  ALTER TABLE "media" DROP COLUMN "search_visibility";
  ALTER TABLE "media" DROP COLUMN "thumbnail_id";
  DROP TYPE "public"."enum_posts_attachments_document_type";
  DROP TYPE "public"."enum_posts_attachments_language";
  DROP TYPE "public"."enum__posts_v_version_attachments_document_type";
  DROP TYPE "public"."enum__posts_v_version_attachments_language";
  DROP TYPE "public"."enum_projects_attachments_document_type";
  DROP TYPE "public"."enum_projects_attachments_language";
  DROP TYPE "public"."enum_media_search_visibility";`)
}
