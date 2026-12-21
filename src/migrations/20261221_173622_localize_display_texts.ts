import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Localise les textes affichés qui restaient communs à toutes les langues :
 * lieu et crédits des actualités, rôle des contributeurs, ville des lieux et de la prochaine
 * édition, lieu des étapes, période des partenaires de projet, nom des partenaires et adresse
 * du bureau (Réglages du site).
 *
 * Aucune donnée n’est perdue : chaque valeur existante est copiée dans toutes les lignes de
 * locale (FR, EN, AR, HE) AVANT la suppression de l’ancienne colonne. L’affichage FR et EN reste
 * donc identique ; les traductions AR / HE sont écrites par la migration de contenu suivante.
 */

/** Colonne déplacée vers une table de locales qui existe déjà (lignes mises à jour). */
const moved = [
  ['posts', 'location', 'posts_locales', 'location'],
  ['posts', 'credits', 'posts_locales', 'credits'],
  ['_posts_v', 'version_location', '_posts_v_locales', 'version_location'],
  ['_posts_v', 'version_credits', '_posts_v_locales', 'version_credits'],
  ['projects_facts_places', 'city', 'projects_facts_places_locales', 'city'],
  ['projects_milestones', 'place', 'projects_milestones_locales', 'place'],
  ['projects_partners', 'period', 'projects_partners_locales', 'period'],
  ['projects', 'facts_next_date_city', 'projects_locales', 'facts_next_date_city'],
  ['site_settings', 'contact_office_address', 'site_settings_locales', 'contact_office_address'],
] as const

/** Colonne déplacée vers une nouvelle table de locales (une ligne créée par langue). */
const created = [
  ['posts_contributors', 'role', 'posts_contributors_locales'],
  ['_posts_v_version_contributors', 'role', '_posts_v_version_contributors_locales'],
  ['partners', 'name', 'partners_locales'],
] as const

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // 1. Contrôle : toute valeur à déplacer doit avoir une ligne FR où être copiée.
  for (const [table, column, locales] of moved) {
    const result = await db.execute(
      sql.raw(`SELECT count(*)::int AS n FROM "${table}" p WHERE p."${column}" IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM "${locales}" l WHERE l._parent_id = p.id AND l._locale = 'fr')`),
    )
    const n = Number((result.rows[0] as { n: number }).n)
    if (n > 0)
      throw new Error(`${table}.${column} : ${n} valeur(s) sans ligne FR — migration annulée.`)
  }

  // 2. Nouvelles tables et colonnes.
  await db.execute(sql`
   CREATE TABLE "posts_contributors_locales" (
  	"role" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_posts_v_version_contributors_locales" (
  	"role" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "partners_locales" (
  	"name" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "posts_locales" ADD COLUMN "location" varchar;
  ALTER TABLE "posts_locales" ADD COLUMN "credits" varchar;
  ALTER TABLE "_posts_v_locales" ADD COLUMN "version_location" varchar;
  ALTER TABLE "_posts_v_locales" ADD COLUMN "version_credits" varchar;
  ALTER TABLE "projects_facts_places_locales" ADD COLUMN "city" varchar;
  ALTER TABLE "projects_milestones_locales" ADD COLUMN "place" varchar;
  ALTER TABLE "projects_partners_locales" ADD COLUMN "period" varchar;
  ALTER TABLE "projects_locales" ADD COLUMN "facts_next_date_city" varchar;
  ALTER TABLE "site_settings_locales" ADD COLUMN "contact_office_address" varchar;
  ALTER TABLE "posts_contributors_locales" ADD CONSTRAINT "posts_contributors_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."posts_contributors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_version_contributors_locales" ADD CONSTRAINT "_posts_v_version_contributors_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v_version_contributors"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partners_locales" ADD CONSTRAINT "partners_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "posts_contributors_locales_locale_parent_id_unique" ON "posts_contributors_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "posts_contributors_locales_parent_id_idx" ON "posts_contributors_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_posts_v_version_contributors_locales_locale_parent_id_uniqu" ON "_posts_v_version_contributors_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_posts_v_version_contributors_locales_parent_id_idx" ON "_posts_v_version_contributors_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "partners_locales_locale_parent_id_unique" ON "partners_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "partners_locales_parent_id_idx" ON "partners_locales" USING btree ("_parent_id");
`)

  // 3. Copie des valeurs dans chaque langue.
  for (const [table, column, locales, target] of moved) {
    await db.execute(
      sql.raw(`UPDATE "${locales}" l SET "${target}" = p."${column}" FROM "${table}" p
        WHERE l._parent_id = p.id AND p."${column}" IS NOT NULL`),
    )
  }
  for (const [table, column, locales] of created) {
    await db.execute(
      sql.raw(`INSERT INTO "${locales}" ("${column}", _locale, _parent_id)
        SELECT p."${column}", loc, p.id FROM "${table}" p
        CROSS JOIN unnest(enum_range(NULL::_locales)) AS loc
        WHERE p."${column}" IS NOT NULL`),
    )
  }

  // 4. Suppression des anciennes colonnes, une fois les valeurs copiées.
  await db.execute(sql`
  ALTER TABLE "posts_contributors" DROP COLUMN "role";
  ALTER TABLE "posts" DROP COLUMN "location";
  ALTER TABLE "posts" DROP COLUMN "credits";
  ALTER TABLE "_posts_v_version_contributors" DROP COLUMN "role";
  ALTER TABLE "_posts_v" DROP COLUMN "version_location";
  ALTER TABLE "_posts_v" DROP COLUMN "version_credits";
  ALTER TABLE "projects_facts_places" DROP COLUMN "city";
  ALTER TABLE "projects_milestones" DROP COLUMN "place";
  ALTER TABLE "projects_partners" DROP COLUMN "period";
  ALTER TABLE "projects" DROP COLUMN "facts_next_date_city";
  ALTER TABLE "partners" DROP COLUMN "name";
  ALTER TABLE "site_settings" DROP COLUMN "contact_office_address";`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "posts_contributors" ADD COLUMN "role" varchar;
  ALTER TABLE "posts" ADD COLUMN "location" varchar;
  ALTER TABLE "posts" ADD COLUMN "credits" varchar;
  ALTER TABLE "_posts_v_version_contributors" ADD COLUMN "role" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_location" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_credits" varchar;
  ALTER TABLE "projects_facts_places" ADD COLUMN "city" varchar;
  ALTER TABLE "projects_milestones" ADD COLUMN "place" varchar;
  ALTER TABLE "projects_partners" ADD COLUMN "period" varchar;
  ALTER TABLE "projects" ADD COLUMN "facts_next_date_city" varchar;
  ALTER TABLE "partners" ADD COLUMN "name" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "contact_office_address" varchar;
`)

  // Les valeurs françaises redeviennent les valeurs communes.
  for (const [table, column, locales, target] of [
    ...moved,
    ...created.map(([t, c, l]) => [t, c, l, c] as const),
  ]) {
    await db.execute(
      sql.raw(`UPDATE "${table}" p SET "${column}" = l."${target}" FROM "${locales}" l
        WHERE l._parent_id = p.id AND l._locale = 'fr'`),
    )
  }

  await db.execute(sql`
  ALTER TABLE "partners" ALTER COLUMN "name" SET NOT NULL;
   DROP TABLE "posts_contributors_locales" CASCADE;
  DROP TABLE "_posts_v_version_contributors_locales" CASCADE;
  DROP TABLE "partners_locales" CASCADE;
  ALTER TABLE "posts_locales" DROP COLUMN "location";
  ALTER TABLE "posts_locales" DROP COLUMN "credits";
  ALTER TABLE "_posts_v_locales" DROP COLUMN "version_location";
  ALTER TABLE "_posts_v_locales" DROP COLUMN "version_credits";
  ALTER TABLE "projects_facts_places_locales" DROP COLUMN "city";
  ALTER TABLE "projects_milestones_locales" DROP COLUMN "place";
  ALTER TABLE "projects_partners_locales" DROP COLUMN "period";
  ALTER TABLE "projects_locales" DROP COLUMN "facts_next_date_city";
  ALTER TABLE "site_settings_locales" DROP COLUMN "contact_office_address";`)
}
