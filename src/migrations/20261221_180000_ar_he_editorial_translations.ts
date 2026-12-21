import { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

import { recomputeProjectIndex } from '@/hooks/projectIndex'
import { applyEditorialTranslations, type EditorialDb } from '@/lib/translation/applyEditorial'
import { editorialLocales } from '@/lib/translation/editorial'

/**
 * Traduction intégrale AR / HE : écrit les traductions versionnées dans `content/translations/`
 * (articles, projets, médias, partenaires, réglages SEO) dans les seules lignes `ar` et `he`.
 * Le FR et l’EN ne sont pas modifiés ; un document dont le FR a changé depuis l’instantané est
 * ignoré et journalisé. L’indexation AR / HE des projets est ensuite recalculée (jamais forcée).
 */
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  const report = await applyEditorialTranslations({
    db: db as unknown as EditorialDb,
    payload,
    req,
  })
  const { docs } = await payload.find({
    collection: 'projects',
    select: {},
    depth: 0,
    limit: 1000,
    pagination: false,
    overrideAccess: true,
    req,
  })
  // AR / HE uniquement : l’indexation FR / EN n’est pas touchée par cette migration.
  for (const project of docs)
    await recomputeProjectIndex(payload, project.id, { only: editorialLocales, req })

  payload.logger.info(
    `[traductions AR/HE] ${report.written.length} écriture(s), ${report.skipped.length} document(s) ignoré(s).`,
  )
  for (const { doc, reasons } of report.skipped)
    payload.logger.warn(`[traductions AR/HE] ${doc} ignoré : ${reasons.join(' ; ')}`)
}

/**
 * Migration de données : les brouillons AR / HE antérieurs ne sont pas conservés ici.
 * Retour arrière = restauration du snapshot Neon « before-ar-he-full-translation ».
 */
export async function down({ payload }: MigrateDownArgs): Promise<void> {
  payload.logger.warn(
    '[traductions AR/HE] Aucun retour automatique : restaurer le snapshot Neon before-ar-he-full-translation.',
  )
}
