import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Copy FR validée par AJM. Les textes personnalisés dans Payload ne sont pas écrasés. */
const descriptions: ReadonlyArray<readonly [slug: string, previous: string, next: string]> = [
  [
    'madem',
    'L’association organise régulièrement des voyages d’étude pour une vingtaine de jeunes juifs d’origine marocaine résidant à l’étranger et soucieux de connaître le pays de leurs ancêtres sous ses différents aspects, politique, économique, social, culturel et religieux.',
    'Organisation de voyages d’étude destinés aux jeunes juifs d’origine marocaine résidant à l’étranger, afin de leur permettre d’appréhender les réalités politiques, économiques, sociales, culturelles et religieuses du Maroc contemporain.',
  ],
  [
    'maroc-en-mouvement',
    'L’association organise régulièrement auprès des Marocains du monde et des citoyens des pays d’accueil, des réunions d’information sur le Maroc actuel avec ses réalités et ses défis.',
    'Organisation de rencontres, de conférences et de réunions d’information à l’international, consacrées aux évolutions, aux enjeux et aux perspectives de développement du Maroc.',
  ],
  [
    'jewish-days',
    'L’Association organise annuellement dans différentes villes du Royaume les « Jewish days », ensemble d’activités culturelles (conférences, visites de lieux de culte, projections de films, concerts, spectacles, expositions...) pour promouvoir la culture judéo-marocaine.',
    'Programmation annuelle de manifestations culturelles dans différentes villes du Royaume, associant conférences, expositions, concerts, projections et visites de sites patrimoniaux.',
  ],
  [
    'relations-internationales',
    'L’association entretient, à travers le monde, d’étroites relations avec ses propres membres, avec d’autres associations, des bibliothèques, des musées, des organisations philanthropiques, ayant le même intérêt que le sien pour le judaïsme marocain.',
    'Développement d’un réseau de relations avec les associations, les musées, les bibliothèques et les organisations philanthropiques partageant un intérêt pour le judaïsme marocain.',
  ],
  [
    'cooperation-academique',
    'L\'association s\'implique dans des conventions de coopération internationales avec des organisations académiques (universités, instituts, laboratoires, etc.) afin d\'ancrer son objet social dans une démarche académique pérenne.',
    'Établissement de conventions de coopération avec des universités, des instituts et des laboratoires de recherche, en vue d’inscrire les missions de l’association dans une démarche scientifique pérenne.',
  ],
  [
    'projets-educatifs',
    'L’association collabore avec le Ministère de l’Education Nationale au Maroc pour l’introduction d’éléments de la culture judéo-marocaine dans les programmes officiels du Ministère.',
    'Contribution à l’intégration de la culture judéo-marocaine dans les programmes scolaires, en collaboration avec le ministère de l’Éducation nationale, et organisation d’activités pédagogiques et de séminaires de formation.',
  ],
  [
    'edition',
    'L’association participe à l’édition d’ouvrages, de médias visuels et audio-visuels.',
    'Participation à la production et à la diffusion de publications, de ressources documentaires, de supports cartographiques et de contenus audiovisuels consacrés au judaïsme marocain.',
  ],
  [
    'rehabilitation',
    'L’association promeut et anime de nombreux projets de réhabilitation de lieux de présence juive au Maroc.',
    'Initiation, promotion et accompagnement de projets de réhabilitation et de valorisation des lieux historiques de présence juive au Maroc.',
  ],
  [
    'spectacles',
    'L’Association produit des spectacles grand public (pièces de théâtre, comédies musicales, concerts) et conférences en relation avec son objet social.',
    'Production et diffusion de créations théâtrales, musicales et artistiques en lien avec l’objet culturel de l’association, à destination du grand public.',
  ],
  [
    'cours-hebreu',
    'L’association organise des cours d’hébreu interactifs en ligne, en partenariat avec l’École de Tourisme de l’Université de Haïfa.',
    'Organisation de cours interactifs d’hébreu en ligne, en partenariat avec l’École de tourisme de l’Université de Haïfa.',
  ],
  [
    'fetes-juives',
    'L’association accueille ses amis de toutes confessions à l’occasion des fêtes juives (Mimouna, Shabbat, Soukkot...).',
    'Organisation de rencontres à l’occasion des fêtes et célébrations du calendrier juif, permettant aux publics de différentes confessions de découvrir leurs dimensions culturelles et traditionnelles.',
  ],
]

async function replaceDescriptions(db: MigrateUpArgs['db'], reverse = false): Promise<void> {
  for (const [slug, previous, next] of descriptions) {
    const [from, to] = reverse ? [next, previous] : [previous, next]
    await db.execute(sql`
      WITH changed AS (
        UPDATE "projects_locales" AS l SET "description" = ${to}
        FROM "projects" AS p
        WHERE l."_parent_id" = p."id" AND p."slug" = ${slug}
          AND l."_locale" = 'fr' AND l."description" = ${from}
        RETURNING l."_parent_id"
      )
      UPDATE "projects" SET
        "translation_source_hash" = NULL,
        "translation_source_updated_at" = now(),
        "updated_at" = now(),
        "translations_en_status" = CASE WHEN "translations_en_translated_at" IS NOT NULL THEN 'outdated'::"enum_projects_translations_en_status" ELSE "translations_en_status" END,
        "translations_ar_status" = CASE WHEN "translations_ar_translated_at" IS NOT NULL THEN 'outdated'::"enum_projects_translations_ar_status" ELSE "translations_ar_status" END,
        "translations_he_status" = CASE WHEN "translations_he_translated_at" IS NOT NULL THEN 'outdated'::"enum_projects_translations_he_status" ELSE "translations_he_status" END
      WHERE "id" IN (SELECT "_parent_id" FROM changed)
    `)
  }
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await replaceDescriptions(db)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await replaceDescriptions(db, true)
}
