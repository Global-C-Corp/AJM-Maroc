import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_sources_source_type" AS ENUM('ajm', 'press', 'institutional', 'academic', 'partner');
  CREATE TYPE "public"."enum_projects_schema_type" AS ENUM('Project', 'EventSeries', 'Course');
  CREATE TYPE "public"."enum_projects_course_details_mode" AS ENUM('onsite', 'online', 'mixed');
  CREATE TYPE "public"."enum_projects_index_override" AS ENUM('auto', 'force-noindex', 'force-index');
  CREATE TYPE "public"."enum_projects_index_status" AS ENUM('index', 'noindex');
  CREATE TYPE "public"."enum_press_media_language" AS ENUM('fr', 'en', 'ar', 'he');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor');
  CREATE TABLE "projects_facts_places" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"city" varchar,
  	"country" varchar DEFAULT 'MA'
  );
  
  CREATE TABLE "projects_facts_places_locales" (
  	"name" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "projects_publications" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"isbn" varchar,
  	"date_published" timestamp(3) with time zone,
  	"url" varchar
  );
  
  CREATE TABLE "projects_publications_locales" (
  	"title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "projects_milestones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"end_date" timestamp(3) with time zone,
  	"place" varchar,
  	"post_id" integer,
  	"source_url" varchar
  );
  
  CREATE TABLE "projects_milestones_locales" (
  	"title" varchar NOT NULL,
  	"summary" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "projects_key_figures" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"source_name" varchar NOT NULL,
  	"source_url" varchar NOT NULL,
  	"source_date" timestamp(3) with time zone NOT NULL,
  	"verified_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "projects_key_figures_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "projects_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"publisher" varchar,
  	"source_type" "enum_projects_sources_source_type" NOT NULL,
  	"url" varchar NOT NULL,
  	"published_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "projects_sources_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "projects_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"partner_id" integer NOT NULL,
  	"period" varchar
  );
  
  CREATE TABLE "projects_partners_locales" (
  	"role" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "projects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer
  );
  
  CREATE TABLE "partners_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer
  );
  
  CREATE TABLE "press_media_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer
  );
  
  CREATE TABLE "users_locales" (
  	"job_title" varchar,
  	"bio" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  -- D8 : projet obligatoire. Arrêt explicite si une publication n’a pas de projet (à rattacher
  -- dans l’admin avant de migrer) ; les anciennes versions reprennent le projet actuel.
  DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM "posts" WHERE "project_id" IS NULL) THEN
      RAISE EXCEPTION 'Migration interrompue : des publications n''ont pas de projet. Rattachez-les avant de migrer.';
    END IF;
  END $$;
  UPDATE "_posts_v" v SET "version_project_id" = p."project_id"
    FROM "posts" p WHERE v."parent_id" = p."id" AND v."version_project_id" IS NULL;
  DELETE FROM "_posts_v" WHERE "version_project_id" IS NULL;
  ALTER TABLE "posts" ALTER COLUMN "project_id" SET NOT NULL;
  ALTER TABLE "_posts_v" ALTER COLUMN "version_project_id" SET NOT NULL;
  ALTER TABLE "posts" ADD COLUMN "is_event" boolean DEFAULT false;
  ALTER TABLE "posts" ADD COLUMN "event_city" varchar;
  ALTER TABLE "posts" ADD COLUMN "event_country" varchar DEFAULT 'MA';
  ALTER TABLE "posts" ADD COLUMN "event_public_access" boolean DEFAULT true;
  -- D7 : mêmes publications qu’avant pour les données structurées Event.
  UPDATE "posts" SET "is_event" = true
    WHERE "action_type" IN ('event', 'conference', 'exhibition', 'show') AND "event_start" IS NOT NULL;
  ALTER TABLE "posts" ADD COLUMN "author_user_id" integer;
  ALTER TABLE "posts" ADD COLUMN "translation_source_updated_at" timestamp(3) with time zone;
  ALTER TABLE "posts" ADD COLUMN "translations_en_reviewed_at" timestamp(3) with time zone;
  ALTER TABLE "posts" ADD COLUMN "translations_en_reviewed_by_id" integer;
  ALTER TABLE "posts" ADD COLUMN "translations_ar_reviewed_at" timestamp(3) with time zone;
  ALTER TABLE "posts" ADD COLUMN "translations_ar_reviewed_by_id" integer;
  ALTER TABLE "posts" ADD COLUMN "translations_he_reviewed_at" timestamp(3) with time zone;
  ALTER TABLE "posts" ADD COLUMN "translations_he_reviewed_by_id" integer;
  ALTER TABLE "_posts_v" ADD COLUMN "version_is_event" boolean DEFAULT false;
  ALTER TABLE "_posts_v" ADD COLUMN "version_event_city" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_event_country" varchar DEFAULT 'MA';
  ALTER TABLE "_posts_v" ADD COLUMN "version_event_public_access" boolean DEFAULT true;
  ALTER TABLE "_posts_v" ADD COLUMN "version_author_user_id" integer;
  ALTER TABLE "_posts_v" ADD COLUMN "version_translation_source_updated_at" timestamp(3) with time zone;
  ALTER TABLE "_posts_v" ADD COLUMN "version_translations_en_reviewed_at" timestamp(3) with time zone;
  ALTER TABLE "_posts_v" ADD COLUMN "version_translations_en_reviewed_by_id" integer;
  ALTER TABLE "_posts_v" ADD COLUMN "version_translations_ar_reviewed_at" timestamp(3) with time zone;
  ALTER TABLE "_posts_v" ADD COLUMN "version_translations_ar_reviewed_by_id" integer;
  ALTER TABLE "_posts_v" ADD COLUMN "version_translations_he_reviewed_at" timestamp(3) with time zone;
  ALTER TABLE "_posts_v" ADD COLUMN "version_translations_he_reviewed_by_id" integer;
  ALTER TABLE "projects" ADD COLUMN "schema_type" "enum_projects_schema_type" DEFAULT 'Project' NOT NULL;
  ALTER TABLE "projects" ADD COLUMN "facts_since" timestamp(3) with time zone;
  ALTER TABLE "projects" ADD COLUMN "facts_next_date_start" timestamp(3) with time zone;
  ALTER TABLE "projects" ADD COLUMN "facts_next_date_end" timestamp(3) with time zone;
  ALTER TABLE "projects" ADD COLUMN "facts_next_date_city" varchar;
  ALTER TABLE "projects" ADD COLUMN "facts_next_date_announcement_url" varchar;
  ALTER TABLE "projects" ADD COLUMN "course_details_place" varchar;
  ALTER TABLE "projects" ADD COLUMN "course_details_mode" "enum_projects_course_details_mode";
  ALTER TABLE "projects" ADD COLUMN "course_details_enrollment_url" varchar;
  ALTER TABLE "projects" ADD COLUMN "has_publications" boolean DEFAULT false;
  ALTER TABLE "projects" ADD COLUMN "responsible_id" integer;
  ALTER TABLE "projects" ADD COLUMN "seo_og_image_id" integer;
  ALTER TABLE "projects" ADD COLUMN "editorial_checks_original_value_confirmed" boolean DEFAULT false;
  ALTER TABLE "projects" ADD COLUMN "editorial_checks_confirmed_by_id" integer;
  ALTER TABLE "projects" ADD COLUMN "editorial_checks_confirmed_at" timestamp(3) with time zone;
  ALTER TABLE "projects" ADD COLUMN "index_override" "enum_projects_index_override" DEFAULT 'auto' NOT NULL;
  ALTER TABLE "projects" ADD COLUMN "override_reason" varchar;
  ALTER TABLE "projects" ADD COLUMN "translation_source_updated_at" timestamp(3) with time zone;
  ALTER TABLE "projects_locales" ADD COLUMN "definition" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "family_label" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "facts_frequency" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "facts_audience" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "facts_programme" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "course_details_level" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "course_details_schedule" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "body" jsonb;
  ALTER TABLE "projects_locales" ADD COLUMN "seo_meta_title" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "seo_meta_description" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "review_reviewed_at" timestamp(3) with time zone;
  ALTER TABLE "projects_locales" ADD COLUMN "review_reviewed_by_id" integer;
  ALTER TABLE "projects_locales" ADD COLUMN "index_status" "enum_projects_index_status" DEFAULT 'noindex';
  ALTER TABLE "projects_locales" ADD COLUMN "index_missing" jsonb;
  ALTER TABLE "press_media" ADD COLUMN "language" "enum_press_media_language";
  ALTER TABLE "media" ADD COLUMN "translation_source_updated_at" timestamp(3) with time zone;
  ALTER TABLE "users" ADD COLUMN "role" "enum_users_role" DEFAULT 'editor' NOT NULL;
  -- Comptes existants : administrateurs (aucun rôle n’existait avant).
  UPDATE "users" SET "role" = 'admin';
  ALTER TABLE "projects_facts_places" ADD CONSTRAINT "projects_facts_places_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_facts_places_locales" ADD CONSTRAINT "projects_facts_places_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_facts_places"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_publications" ADD CONSTRAINT "projects_publications_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_publications_locales" ADD CONSTRAINT "projects_publications_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_milestones" ADD CONSTRAINT "projects_milestones_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_milestones" ADD CONSTRAINT "projects_milestones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_milestones_locales" ADD CONSTRAINT "projects_milestones_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_milestones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_key_figures" ADD CONSTRAINT "projects_key_figures_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_key_figures_locales" ADD CONSTRAINT "projects_key_figures_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_key_figures"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_sources" ADD CONSTRAINT "projects_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_sources_locales" ADD CONSTRAINT "projects_sources_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_sources"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_partners" ADD CONSTRAINT "projects_partners_partner_id_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."partners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_partners" ADD CONSTRAINT "projects_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_partners_locales" ADD CONSTRAINT "projects_partners_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partners_rels" ADD CONSTRAINT "partners_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partners_rels" ADD CONSTRAINT "partners_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "press_media_rels" ADD CONSTRAINT "press_media_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."press_media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "press_media_rels" ADD CONSTRAINT "press_media_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_locales" ADD CONSTRAINT "users_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_facts_places_order_idx" ON "projects_facts_places" USING btree ("_order");
  CREATE INDEX "projects_facts_places_parent_id_idx" ON "projects_facts_places" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "projects_facts_places_locales_locale_parent_id_unique" ON "projects_facts_places_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_facts_places_locales_parent_id_idx" ON "projects_facts_places_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_publications_order_idx" ON "projects_publications" USING btree ("_order");
  CREATE INDEX "projects_publications_parent_id_idx" ON "projects_publications" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "projects_publications_locales_locale_parent_id_unique" ON "projects_publications_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_publications_locales_parent_id_idx" ON "projects_publications_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_milestones_order_idx" ON "projects_milestones" USING btree ("_order");
  CREATE INDEX "projects_milestones_parent_id_idx" ON "projects_milestones" USING btree ("_parent_id");
  CREATE INDEX "projects_milestones_post_idx" ON "projects_milestones" USING btree ("post_id");
  CREATE UNIQUE INDEX "projects_milestones_locales_locale_parent_id_unique" ON "projects_milestones_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_milestones_locales_parent_id_idx" ON "projects_milestones_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_key_figures_order_idx" ON "projects_key_figures" USING btree ("_order");
  CREATE INDEX "projects_key_figures_parent_id_idx" ON "projects_key_figures" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "projects_key_figures_locales_locale_parent_id_unique" ON "projects_key_figures_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_key_figures_locales_parent_id_idx" ON "projects_key_figures_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_sources_order_idx" ON "projects_sources" USING btree ("_order");
  CREATE INDEX "projects_sources_parent_id_idx" ON "projects_sources" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "projects_sources_locales_locale_parent_id_unique" ON "projects_sources_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_sources_locales_parent_id_idx" ON "projects_sources_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_partners_order_idx" ON "projects_partners" USING btree ("_order");
  CREATE INDEX "projects_partners_parent_id_idx" ON "projects_partners" USING btree ("_parent_id");
  CREATE INDEX "projects_partners_partner_idx" ON "projects_partners" USING btree ("partner_id");
  CREATE UNIQUE INDEX "projects_partners_locales_locale_parent_id_unique" ON "projects_partners_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projects_partners_locales_parent_id_idx" ON "projects_partners_locales" USING btree ("_parent_id");
  CREATE INDEX "projects_rels_order_idx" ON "projects_rels" USING btree ("order");
  CREATE INDEX "projects_rels_parent_idx" ON "projects_rels" USING btree ("parent_id");
  CREATE INDEX "projects_rels_path_idx" ON "projects_rels" USING btree ("path");
  CREATE INDEX "projects_rels_projects_id_idx" ON "projects_rels" USING btree ("projects_id");
  CREATE INDEX "partners_rels_order_idx" ON "partners_rels" USING btree ("order");
  CREATE INDEX "partners_rels_parent_idx" ON "partners_rels" USING btree ("parent_id");
  CREATE INDEX "partners_rels_path_idx" ON "partners_rels" USING btree ("path");
  CREATE INDEX "partners_rels_projects_id_idx" ON "partners_rels" USING btree ("projects_id");
  CREATE INDEX "press_media_rels_order_idx" ON "press_media_rels" USING btree ("order");
  CREATE INDEX "press_media_rels_parent_idx" ON "press_media_rels" USING btree ("parent_id");
  CREATE INDEX "press_media_rels_path_idx" ON "press_media_rels" USING btree ("path");
  CREATE INDEX "press_media_rels_projects_id_idx" ON "press_media_rels" USING btree ("projects_id");
  CREATE UNIQUE INDEX "users_locales_locale_parent_id_unique" ON "users_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "users_locales_parent_id_idx" ON "users_locales" USING btree ("_parent_id");
  ALTER TABLE "posts" ADD CONSTRAINT "posts_author_user_id_users_id_fk" FOREIGN KEY ("author_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_translations_en_reviewed_by_id_users_id_fk" FOREIGN KEY ("translations_en_reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_translations_ar_reviewed_by_id_users_id_fk" FOREIGN KEY ("translations_ar_reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_translations_he_reviewed_by_id_users_id_fk" FOREIGN KEY ("translations_he_reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_author_user_id_users_id_fk" FOREIGN KEY ("version_author_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_translations_en_reviewed_by_id_users_id_fk" FOREIGN KEY ("version_translations_en_reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_translations_ar_reviewed_by_id_users_id_fk" FOREIGN KEY ("version_translations_ar_reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_translations_he_reviewed_by_id_users_id_fk" FOREIGN KEY ("version_translations_he_reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_responsible_id_users_id_fk" FOREIGN KEY ("responsible_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_editorial_checks_confirmed_by_id_users_id_fk" FOREIGN KEY ("editorial_checks_confirmed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_locales" ADD CONSTRAINT "projects_locales_review_reviewed_by_id_users_id_fk" FOREIGN KEY ("review_reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "posts_author_user_idx" ON "posts" USING btree ("author_user_id");
  CREATE INDEX "posts_translations_en_translations_en_reviewed_by_idx" ON "posts" USING btree ("translations_en_reviewed_by_id");
  CREATE INDEX "posts_translations_ar_translations_ar_reviewed_by_idx" ON "posts" USING btree ("translations_ar_reviewed_by_id");
  CREATE INDEX "posts_translations_he_translations_he_reviewed_by_idx" ON "posts" USING btree ("translations_he_reviewed_by_id");
  CREATE INDEX "_posts_v_version_version_author_user_idx" ON "_posts_v" USING btree ("version_author_user_id");
  CREATE INDEX "_posts_v_version_translations_en_version_translations_en_idx" ON "_posts_v" USING btree ("version_translations_en_reviewed_by_id");
  CREATE INDEX "_posts_v_version_translations_ar_version_translations_ar_idx" ON "_posts_v" USING btree ("version_translations_ar_reviewed_by_id");
  CREATE INDEX "_posts_v_version_translations_he_version_translations_he_idx" ON "_posts_v" USING btree ("version_translations_he_reviewed_by_id");
  CREATE INDEX "projects_responsible_idx" ON "projects" USING btree ("responsible_id");
  CREATE INDEX "projects_seo_seo_og_image_idx" ON "projects" USING btree ("seo_og_image_id");
  CREATE INDEX "projects_editorial_checks_editorial_checks_confirmed_by_idx" ON "projects" USING btree ("editorial_checks_confirmed_by_id");
  CREATE INDEX "projects_review_review_reviewed_by_idx" ON "projects_locales" USING btree ("review_reviewed_by_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_facts_places" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_facts_places_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_publications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_publications_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_milestones" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_milestones_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_key_figures" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_key_figures_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_sources" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_sources_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_partners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_partners_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "partners_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "press_media_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "users_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "projects_facts_places" CASCADE;
  DROP TABLE "projects_facts_places_locales" CASCADE;
  DROP TABLE "projects_publications" CASCADE;
  DROP TABLE "projects_publications_locales" CASCADE;
  DROP TABLE "projects_milestones" CASCADE;
  DROP TABLE "projects_milestones_locales" CASCADE;
  DROP TABLE "projects_key_figures" CASCADE;
  DROP TABLE "projects_key_figures_locales" CASCADE;
  DROP TABLE "projects_sources" CASCADE;
  DROP TABLE "projects_sources_locales" CASCADE;
  DROP TABLE "projects_partners" CASCADE;
  DROP TABLE "projects_partners_locales" CASCADE;
  DROP TABLE "projects_rels" CASCADE;
  DROP TABLE "partners_rels" CASCADE;
  DROP TABLE "press_media_rels" CASCADE;
  DROP TABLE "users_locales" CASCADE;
  ALTER TABLE "posts" DROP CONSTRAINT "posts_author_user_id_users_id_fk";
  
  ALTER TABLE "posts" DROP CONSTRAINT "posts_translations_en_reviewed_by_id_users_id_fk";
  
  ALTER TABLE "posts" DROP CONSTRAINT "posts_translations_ar_reviewed_by_id_users_id_fk";
  
  ALTER TABLE "posts" DROP CONSTRAINT "posts_translations_he_reviewed_by_id_users_id_fk";
  
  ALTER TABLE "_posts_v" DROP CONSTRAINT "_posts_v_version_author_user_id_users_id_fk";
  
  ALTER TABLE "_posts_v" DROP CONSTRAINT "_posts_v_version_translations_en_reviewed_by_id_users_id_fk";
  
  ALTER TABLE "_posts_v" DROP CONSTRAINT "_posts_v_version_translations_ar_reviewed_by_id_users_id_fk";
  
  ALTER TABLE "_posts_v" DROP CONSTRAINT "_posts_v_version_translations_he_reviewed_by_id_users_id_fk";
  
  ALTER TABLE "projects" DROP CONSTRAINT "projects_responsible_id_users_id_fk";
  
  ALTER TABLE "projects" DROP CONSTRAINT "projects_seo_og_image_id_media_id_fk";
  
  ALTER TABLE "projects" DROP CONSTRAINT "projects_editorial_checks_confirmed_by_id_users_id_fk";
  
  ALTER TABLE "projects_locales" DROP CONSTRAINT "projects_locales_review_reviewed_by_id_users_id_fk";
  
  DROP INDEX "posts_author_user_idx";
  DROP INDEX "posts_translations_en_translations_en_reviewed_by_idx";
  DROP INDEX "posts_translations_ar_translations_ar_reviewed_by_idx";
  DROP INDEX "posts_translations_he_translations_he_reviewed_by_idx";
  DROP INDEX "_posts_v_version_version_author_user_idx";
  DROP INDEX "_posts_v_version_translations_en_version_translations_en_idx";
  DROP INDEX "_posts_v_version_translations_ar_version_translations_ar_idx";
  DROP INDEX "_posts_v_version_translations_he_version_translations_he_idx";
  DROP INDEX "projects_responsible_idx";
  DROP INDEX "projects_seo_seo_og_image_idx";
  DROP INDEX "projects_editorial_checks_editorial_checks_confirmed_by_idx";
  DROP INDEX "projects_review_review_reviewed_by_idx";
  ALTER TABLE "posts" ALTER COLUMN "project_id" DROP NOT NULL;
  ALTER TABLE "_posts_v" ALTER COLUMN "version_project_id" DROP NOT NULL;
  ALTER TABLE "posts" DROP COLUMN "is_event";
  ALTER TABLE "posts" DROP COLUMN "event_city";
  ALTER TABLE "posts" DROP COLUMN "event_country";
  ALTER TABLE "posts" DROP COLUMN "event_public_access";
  ALTER TABLE "posts" DROP COLUMN "author_user_id";
  ALTER TABLE "posts" DROP COLUMN "translation_source_updated_at";
  ALTER TABLE "posts" DROP COLUMN "translations_en_reviewed_at";
  ALTER TABLE "posts" DROP COLUMN "translations_en_reviewed_by_id";
  ALTER TABLE "posts" DROP COLUMN "translations_ar_reviewed_at";
  ALTER TABLE "posts" DROP COLUMN "translations_ar_reviewed_by_id";
  ALTER TABLE "posts" DROP COLUMN "translations_he_reviewed_at";
  ALTER TABLE "posts" DROP COLUMN "translations_he_reviewed_by_id";
  ALTER TABLE "_posts_v" DROP COLUMN "version_is_event";
  ALTER TABLE "_posts_v" DROP COLUMN "version_event_city";
  ALTER TABLE "_posts_v" DROP COLUMN "version_event_country";
  ALTER TABLE "_posts_v" DROP COLUMN "version_event_public_access";
  ALTER TABLE "_posts_v" DROP COLUMN "version_author_user_id";
  ALTER TABLE "_posts_v" DROP COLUMN "version_translation_source_updated_at";
  ALTER TABLE "_posts_v" DROP COLUMN "version_translations_en_reviewed_at";
  ALTER TABLE "_posts_v" DROP COLUMN "version_translations_en_reviewed_by_id";
  ALTER TABLE "_posts_v" DROP COLUMN "version_translations_ar_reviewed_at";
  ALTER TABLE "_posts_v" DROP COLUMN "version_translations_ar_reviewed_by_id";
  ALTER TABLE "_posts_v" DROP COLUMN "version_translations_he_reviewed_at";
  ALTER TABLE "_posts_v" DROP COLUMN "version_translations_he_reviewed_by_id";
  ALTER TABLE "projects" DROP COLUMN "schema_type";
  ALTER TABLE "projects" DROP COLUMN "facts_since";
  ALTER TABLE "projects" DROP COLUMN "facts_next_date_start";
  ALTER TABLE "projects" DROP COLUMN "facts_next_date_end";
  ALTER TABLE "projects" DROP COLUMN "facts_next_date_city";
  ALTER TABLE "projects" DROP COLUMN "facts_next_date_announcement_url";
  ALTER TABLE "projects" DROP COLUMN "course_details_place";
  ALTER TABLE "projects" DROP COLUMN "course_details_mode";
  ALTER TABLE "projects" DROP COLUMN "course_details_enrollment_url";
  ALTER TABLE "projects" DROP COLUMN "has_publications";
  ALTER TABLE "projects" DROP COLUMN "responsible_id";
  ALTER TABLE "projects" DROP COLUMN "seo_og_image_id";
  ALTER TABLE "projects" DROP COLUMN "editorial_checks_original_value_confirmed";
  ALTER TABLE "projects" DROP COLUMN "editorial_checks_confirmed_by_id";
  ALTER TABLE "projects" DROP COLUMN "editorial_checks_confirmed_at";
  ALTER TABLE "projects" DROP COLUMN "index_override";
  ALTER TABLE "projects" DROP COLUMN "override_reason";
  ALTER TABLE "projects" DROP COLUMN "translation_source_updated_at";
  ALTER TABLE "projects_locales" DROP COLUMN "definition";
  ALTER TABLE "projects_locales" DROP COLUMN "family_label";
  ALTER TABLE "projects_locales" DROP COLUMN "facts_frequency";
  ALTER TABLE "projects_locales" DROP COLUMN "facts_audience";
  ALTER TABLE "projects_locales" DROP COLUMN "facts_programme";
  ALTER TABLE "projects_locales" DROP COLUMN "course_details_level";
  ALTER TABLE "projects_locales" DROP COLUMN "course_details_schedule";
  ALTER TABLE "projects_locales" DROP COLUMN "body";
  ALTER TABLE "projects_locales" DROP COLUMN "seo_meta_title";
  ALTER TABLE "projects_locales" DROP COLUMN "seo_meta_description";
  ALTER TABLE "projects_locales" DROP COLUMN "review_reviewed_at";
  ALTER TABLE "projects_locales" DROP COLUMN "review_reviewed_by_id";
  ALTER TABLE "projects_locales" DROP COLUMN "index_status";
  ALTER TABLE "projects_locales" DROP COLUMN "index_missing";
  ALTER TABLE "press_media" DROP COLUMN "language";
  ALTER TABLE "media" DROP COLUMN "translation_source_updated_at";
  ALTER TABLE "users" DROP COLUMN "role";
  DROP TYPE "public"."enum_projects_sources_source_type";
  DROP TYPE "public"."enum_projects_schema_type";
  DROP TYPE "public"."enum_projects_course_details_mode";
  DROP TYPE "public"."enum_projects_index_override";
  DROP TYPE "public"."enum_projects_index_status";
  DROP TYPE "public"."enum_press_media_language";
  DROP TYPE "public"."enum_users_role";`)
}
