/**
 * Seed idempotent : 11 projets officiels + coordonnées des Réglages du site.
 *
 *   pnpm seed                 → projets + réglages (+ admin si SEED_ADMIN_EMAIL/PASSWORD et aucun utilisateur)
 *   pnpm seed -- --demo       → ajoute des publications de DÉMONSTRATION (refusé en production)
 *   pnpm seed:deploy          → étape de build Vercel : n’agit que si SEED_ON_DEPLOY est défini
 *                               (`1` → projets + réglages ; `demo` → + démonstration, previews uniquement)
 *
 * Les publications de démonstration sont clairement marquées « [Démo] » et ne doivent
 * jamais être publiées en production.
 */
import sharp from 'sharp'
import { getPayload } from 'payload'

import config from '@payload-config'
import { contactSeed, projectSeeds } from '@/content/institutional'
import { TRANSLATION_QUEUE } from '@/hooks/translation'
import { isTranslationConfigured } from '@/lib/translation/provider'

const deployMode = process.argv.includes('--deploy')
const seedOnDeploy = process.env.SEED_ON_DEPLOY?.trim()
if (deployMode && !seedOnDeploy) {
  console.log('[seed] SEED_ON_DEPLOY non défini : seed ignoré.')
  process.exit(0)
}
const demo = process.argv.includes('--demo') || (deployMode && seedOnDeploy === 'demo')
// Sur Vercel, seule la production est concernée (les previews ont leur propre base).
const productionEnv = process.env.VERCEL_ENV
  ? process.env.VERCEL_ENV === 'production'
  : process.env.NODE_ENV === 'production'
if (demo && productionEnv) {
  throw new Error('Le seed de démonstration est interdit en production.')
}

const payload = await getPayload({ config })
const log = (msg: string) => payload.logger.info(`[seed] ${msg}`)

// --- Projets ---------------------------------------------------------------
const projectIds = new Map<string, number | string>()
for (const project of projectSeeds) {
  const existing = await payload.find({
    collection: 'projects',
    where: { slug: { equals: project.slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const data = {
    name: project.name,
    slug: project.slug,
    description: project.description,
    icon: project.icon,
    ...('shortName' in project ? { shortName: project.shortName } : {}),
    order: project.order,
    active: true,
    schemaType: 'Project' as const,
    indexOverride: 'auto' as const,
  }
  const current = existing.docs[0]
  if (current) {
    projectIds.set(project.slug, current.id)
    // Mise à niveau douce (refonte) : seules les valeurs encore égales au seed initial changent.
    const legacyIcon = 'legacyIcon' in project ? project.legacyIcon : null
    const shortName = 'shortName' in project ? project.shortName : null
    const patch = {
      ...(legacyIcon && current.icon === legacyIcon ? { icon: project.icon } : {}),
      ...(shortName && !current.shortName ? { shortName } : {}),
    }
    if (Object.keys(patch).length) {
      await payload.update({
        collection: 'projects',
        id: current.id,
        data: patch,
        overrideAccess: true,
        context: { skipTranslation: true },
      })
      log(`projet mis à niveau : ${project.slug}`)
    } else {
      log(`projet existant conservé : ${project.slug}`)
    }
  } else {
    const created = await payload.create({
      collection: 'projects',
      data,
      locale: 'fr',
      overrideAccess: true,
    })
    projectIds.set(project.slug, created.id)
    log(`projet créé : ${project.slug}`)
  }
}

// --- Réglages du site ------------------------------------------------------
const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true })
if (!settings.contact?.email) {
  await payload.updateGlobal({
    slug: 'site-settings',
    data: { contact: contactSeed },
    overrideAccess: true,
  })
  log('coordonnées initialisées')
}

// --- Administrateur (optionnel) ------------------------------------------
const users = await payload.count({ collection: 'users', overrideAccess: true })
if (users.totalDocs === 0 && process.env.SEED_ADMIN_EMAIL && process.env.SEED_ADMIN_PASSWORD) {
  await payload.create({
    collection: 'users',
    data: {
      email: process.env.SEED_ADMIN_EMAIL,
      password: process.env.SEED_ADMIN_PASSWORD,
      name: 'Admin',
      role: 'admin',
    },
    overrideAccess: true,
  })
  log(`administrateur créé : ${process.env.SEED_ADMIN_EMAIL}`)
}

// --- Démonstration (local et previews uniquement) ------------------------
if (demo) {
  const text = (t: string, format = 0) => ({
    type: 'text',
    text: t,
    format,
    version: 1,
    detail: 0,
    mode: 'normal',
    style: '',
  })
  const block = (type: string, children: unknown[], extra: Record<string, unknown> = {}) => ({
    type,
    children,
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
    ...extra,
  })
  const p = (...children: unknown[]) =>
    block('paragraph', children, { textFormat: 0, textStyle: '' })

  const palette = ['#145dff', '#0f38be', '#2879ff', '#11225a', '#509eff', '#0a44eb']
  const makeImage = async (i: number) => {
    const color = palette[i % palette.length]
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000">
      <rect width="100%" height="100%" fill="${color}"/>
      <g fill="none" stroke="#ffd528" stroke-opacity=".55" stroke-width="10">
        ${Array.from({ length: 7 }, (_, k) => `<path d="M${120 + k * 220} 1000 V520 a100 100 0 0 1 200 0 V1000"/>`).join('')}
      </g>
      <text x="80" y="140" font-family="sans-serif" font-size="72" fill="#ffffff">Image de démonstration ${i + 1}</text>
    </svg>`
    const data = await sharp(Buffer.from(svg)).jpeg({ quality: 80 }).toBuffer()
    const doc = await payload.create({
      collection: 'media',
      data: {
        alt: `Image de démonstration ${i + 1} : motif d’arcades sur fond bleu`,
        credit: 'Démo',
      },
      file: { data, mimetype: 'image/jpeg', name: `demo-${i + 1}.jpg`, size: data.length },
      overrideAccess: true,
    })
    return doc.id
  }

  const existingDemo = await payload.count({
    collection: 'posts',
    where: { slug: { like: 'demo-' } },
    overrideAccess: true,
  })
  if (existingDemo.totalDocs === 0) {
    const images = await Promise.all(Array.from({ length: 6 }, (_, i) => makeImage(i)))
    const slugs = [...projectIds.keys()]
    for (let i = 0; i < 14; i++) {
      const projectSlug = slugs[i % 5]
      const start = new Date(Date.UTC(2026, 10 - (i % 10), 3 + i, 18, 0))
      await payload.create({
        collection: 'posts',
        locale: 'fr',
        overrideAccess: true,
        data: {
          title: `[Démo] Publication de démonstration n° ${i + 1}`,
          slug: `demo-publication-${i + 1}`,
          status: 'published',
          publishedAt: new Date(Date.UTC(2026, 10, 30 - i)).toISOString(),
          project: projectIds.get(projectSlug) as number,
          actionType: i % 3 === 0 ? 'event' : i % 3 === 1 ? 'conference' : 'announcement',
          location: i % 2 === 0 ? 'Rabat' : 'Casablanca',
          eventStart: i % 3 === 0 ? start.toISOString() : undefined,
          eventEnd:
            i % 3 === 0 ? new Date(start.getTime() + 2 * 86_400_000).toISOString() : undefined,
          excerpt:
            'Texte de démonstration servant uniquement à vérifier la mise en page locale. Ce contenu n’est pas un contenu AJM.',
          featuredMedia: images[i % images.length] as number,
          gallery: i === 0 ? (images as number[]) : undefined,
          author: i === 0 ? 'Rédaction (démo)' : undefined,
          richContent: {
            root: block('root', [
              p(
                text('Paragraphe de démonstration. '),
                text('Texte en gras', 1),
                text(' puis texte normal pour vérifier le rendu des nœuds.'),
              ),
              block('heading', [text('Intertitre de niveau 2')], { tag: 'h2' }),
              p(
                text(
                  'Second paragraphe de démonstration, avec un contenu suffisamment long pour vérifier la longueur de ligne et la lisibilité du corps de texte.',
                ),
              ),
              block(
                'list',
                [
                  block('listitem', [text('Premier élément de liste')], { value: 1 }),
                  block('listitem', [text('Deuxième élément de liste')], { value: 2 }),
                ],
                { listType: 'bullet', start: 1, tag: 'ul' },
              ),
              block('heading', [text('Intertitre de niveau 3')], { tag: 'h3' }),
              block('quote', [text('Citation de démonstration.')]),
              {
                type: 'block',
                version: 2,
                format: '',
                fields: {
                  id: `demo-gal-${i}`,
                  blockName: '',
                  blockType: 'gallery',
                  images: (images as number[]).slice(0, 4),
                  caption: 'Galerie de démonstration',
                },
              },
            ]),
          } as never,
        },
      })
    }
    log('14 publications de démonstration créées')
  }
}

// --- Traductions en attente ------------------------------------------------
if (isTranslationConfigured()) {
  const result = await payload.jobs.run({ queue: TRANSLATION_QUEUE, limit: 200 })
  log(
    `jobs de traduction exécutés : ${JSON.stringify(result.jobStatus ? Object.keys(result.jobStatus).length : result)}`,
  )
}

log('terminé')
process.exit(0)
