/**
 * Upsert des 11 projets officiels (par slug), partagé par `pnpm seed` et `pnpm seed:projects`.
 * Projet existant : mise à niveau douce, seules les valeurs encore égales au seed initial (ou
 * vides / par défaut) changent ; une modification d’éditeur n’est jamais écrasée.
 */
import type { Payload } from 'payload'

import { projectSeeds } from '@/content/institutional'

export async function upsertProjects(
  payload: Payload,
  log: (msg: string) => void,
): Promise<Map<string, number>> {
  const projectIds = new Map<string, number>()
  for (const project of projectSeeds) {
    const existing = await payload.find({
      collection: 'projects',
      where: { slug: { equals: project.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const current = existing.docs[0]
    if (current) {
      projectIds.set(project.slug, current.id)
      const legacyIcon = 'legacyIcon' in project ? project.legacyIcon : null
      const shortName = 'shortName' in project ? project.shortName : null
      const patch = {
        ...(legacyIcon && current.icon === legacyIcon ? { icon: project.icon } : {}),
        ...(shortName && !current.shortName ? { shortName } : {}),
        // Famille D-06 : seulement si la valeur est encore celle par défaut / vide.
        ...(project.schemaType !== 'Project' && current.schemaType === 'Project'
          ? { schemaType: project.schemaType }
          : {}),
        ...(!current.familyLabel ? { familyLabel: project.familyLabel } : {}),
      }
      if (Object.keys(patch).length) {
        await payload.update({
          collection: 'projects',
          id: current.id,
          data: patch,
          locale: 'fr',
          overrideAccess: true,
          context: { skipTranslation: true },
        })
        log(`projet mis à niveau : ${project.slug}`)
      } else {
        log(`projet existant conservé : ${project.slug}`)
      }
      continue
    }
    const created = await payload.create({
      collection: 'projects',
      data: {
        name: project.name,
        slug: project.slug,
        description: project.description,
        icon: project.icon,
        ...('shortName' in project ? { shortName: project.shortName } : {}),
        order: project.order,
        active: true,
        schemaType: project.schemaType,
        familyLabel: project.familyLabel,
        indexOverride: 'auto',
      },
      locale: 'fr',
      overrideAccess: true,
    })
    projectIds.set(project.slug, created.id)
    log(`projet créé : ${project.slug}`)
  }
  return projectIds
}
