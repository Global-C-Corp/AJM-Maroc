/**
 * Documents PDF — modèle de données : nom public, taille maximale, suppression protégée,
 * validations du tableau `attachments`, historique des noms, vignette générée.
 * Base PostgreSQL locale migrée ; fichiers sur disque (pas de jeton Blob). Fixtures générées.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'

import config from '@payload-config'
import { PDF_TOO_LARGE_MESSAGE } from '@/lib/documents/options'

import { assertDisposableDatabase } from '../helpers/db'
import { makeTestPdf } from '../helpers/pdf'

const hasDb = Boolean(process.env.DATABASE_URL)
if (hasDb) assertDisposableDatabase('Tests documents (modèle)')
const context = { skipTranslation: true, skipRevalidate: true }
const tag = `t${Date.now().toString(36)}`

describe.skipIf(!hasDb)('documents PDF : modèle', () => {
  let payload: Payload
  const created: { collection: 'media' | 'projects' | 'posts'; id: number }[] = []

  const createPdf = async (name: string, data: Record<string, unknown> = {}, targetBytes = 0) => {
    const buffer = await makeTestPdf({ title: name, targetBytes })
    const doc = await payload.create({
      collection: 'media',
      data,
      file: { data: buffer, mimetype: 'application/pdf', name, size: buffer.length },
      overrideAccess: true,
      context,
    })
    created.push({ collection: 'media', id: doc.id })
    return doc
  }

  const createImage = async (name: string, data: Record<string, unknown> = {}) => {
    const buffer = await sharp({
      create: { width: 8, height: 8, channels: 3, background: '#0f38be' },
    })
      .webp()
      .toBuffer()
    const doc = await payload.create({
      collection: 'media',
      data,
      file: { data: buffer, mimetype: 'image/webp', name, size: buffer.length },
      overrideAccess: true,
      context,
    })
    created.push({ collection: 'media', id: doc.id })
    return doc
  }

  const createProject = async (data: Record<string, unknown>) => {
    const doc = await payload.create({
      collection: 'projects',
      locale: 'fr',
      data: {
        name: `Projet documents ${tag}`,
        slug: `test-documents-${tag}-${created.length}`,
        description: 'Projet de test.',
        schemaType: 'Project',
        active: false,
        ...data,
      } as never,
      overrideAccess: true,
      context,
    })
    created.push({ collection: 'projects', id: doc.id })
    return doc
  }

  beforeAll(async () => {
    payload = await getPayload({ config })
  })

  afterAll(async () => {
    for (const { collection, id } of [...created].reverse()) {
      if (collection === 'media') continue
      await payload.delete({ collection, id, overrideAccess: true, context }).catch(() => undefined)
    }
    for (const { collection, id } of created.filter((c) => c.collection === 'media').reverse()) {
      await payload.delete({ collection, id, overrideAccess: true, context }).catch(() => undefined)
    }
  })

  it('préremplit le nom public et le dédoublonne (-2)', async () => {
    const first = await createPdf(`Brochure Voyage Étude ${tag} 2018.PDF`)
    expect(first.publicFilename).toBe(`ajm-brochure-voyage-etude-${tag}-2018.pdf`)
    expect(first.alt ?? null).toBeNull()
    const second = await createPdf(`brochure voyage etude ${tag} 2018.pdf`)
    expect(second.publicFilename).toBe(`ajm-brochure-voyage-etude-${tag}-2018-2.pdf`)
  })

  it('refuse un nom public hors format', async () => {
    const doc = await createPdf(`format-${tag}.pdf`)
    await expect(
      payload.update({
        collection: 'media',
        id: doc.id,
        data: { publicFilename: 'AJM_Madem.pdf' },
        overrideAccess: true,
        context,
      }),
    ).rejects.toThrow(/Nom public/)
  })

  it('refuse un PDF de plus de 25 Mo avec le message prévu', async () => {
    await expect(createPdf(`trop-gros-${tag}.pdf`, {}, 25_100_000)).rejects.toThrow(
      PDF_TOO_LARGE_MESSAGE,
    )
  })

  it('exige toujours le texte alternatif d’une image', async () => {
    await expect(createImage(`image-sans-alt-${tag}.webp`)).rejects.toThrow(/Texte alternatif/)
  })

  it('valide le tableau : PDF seulement, sans doublon, article du même projet', async () => {
    const pdf = await createPdf(`tableau-${tag}.pdf`)
    const image = await createImage(`tableau-image-${tag}.webp`, { alt: 'Image de test' })
    const row = {
      file: pdf.id,
      title: 'Titre',
      documentType: 'brochure' as const,
      language: 'fr' as const,
    }

    await expect(createProject({ attachments: [row, row] })).rejects.toThrow(/Documents/)
    await expect(createProject({ attachments: [{ ...row, file: image.id }] })).rejects.toThrow(
      /Fichier PDF/,
    )

    const project = await createProject({ attachments: [row] })
    const other = await createProject({})
    const post = await payload.create({
      collection: 'posts',
      locale: 'fr',
      data: {
        title: `Article autre projet ${tag}`,
        slug: `test-documents-article-${tag}`,
        project: other.id,
        status: 'draft',
      },
      overrideAccess: true,
      context,
    })
    created.push({ collection: 'posts', id: post.id })
    await expect(
      payload.update({
        collection: 'projects',
        id: project.id,
        data: { attachments: [{ ...row, relatedPost: post.id }] },
        overrideAccess: true,
        context,
      }),
    ).rejects.toThrow(/Édition ou article lié/)

    const six = Array.from({ length: 6 }, () => row)
    await expect(
      payload.update({
        collection: 'posts',
        id: post.id,
        data: { attachments: six },
        overrideAccess: true,
        context,
      }),
    ).rejects.toThrow(/Documents/)
  })

  it('refuse de supprimer un PDF joint et liste les pages', async () => {
    const pdf = await createPdf(`joint-${tag}.pdf`)
    const project = await createProject({
      attachments: [{ file: pdf.id, title: 'Titre', documentType: 'programme', language: 'fr' }],
    })
    await expect(
      payload.delete({ collection: 'media', id: pdf.id, overrideAccess: true, context }),
    ).rejects.toThrow(
      `Ce fichier est joint à : Projet ${project.name}. Retirez-le de ces pages avant de le supprimer.`,
    )
  })

  it('supprime un PDF retiré des pages même si une ancienne version d’article le cite', async () => {
    const pdf = await createPdf(`version-${tag}.pdf`)
    const project = await createProject({})
    const post = await payload.create({
      collection: 'posts',
      locale: 'fr',
      data: {
        title: `Article versionné ${tag}`,
        slug: `test-documents-version-${tag}`,
        project: project.id,
        status: 'draft',
        attachments: [{ file: pdf.id, title: 'Titre', documentType: 'rapport', language: 'fr' }],
      },
      overrideAccess: true,
      context,
    })
    created.push({ collection: 'posts', id: post.id })
    // Le PDF est retiré de l’article : seule la version précédente le cite encore.
    await payload.update({
      collection: 'posts',
      id: post.id,
      data: { attachments: [] },
      overrideAccess: true,
      context,
    })
    await expect(
      payload.delete({ collection: 'media', id: pdf.id, overrideAccess: true, context }),
    ).resolves.toMatchObject({ id: pdf.id })
    // Le champ reste obligatoire à l’enregistrement.
    await expect(
      payload.update({
        collection: 'posts',
        id: post.id,
        data: {
          attachments: [{ title: 'Sans fichier', documentType: 'rapport', language: 'fr' }],
        } as never,
        overrideAccess: true,
        context,
      }),
    ).rejects.toThrow(/Fichier PDF/)
  })

  it('garde l’ancien nom public quand le PDF est publié, pas sinon', async () => {
    const pdf = await createPdf(`renomme-${tag}-2016.pdf`)
    const before = pdf.publicFilename as string
    const unpublished = await payload.update({
      collection: 'media',
      id: pdf.id,
      data: { publicFilename: `ajm-renomme-${tag}-a-2016.pdf` },
      overrideAccess: true,
      context,
    })
    expect(unpublished.previousPublicFilenames ?? []).toHaveLength(0)

    await createProject({
      active: true,
      attachments: [{ file: pdf.id, title: 'Titre', documentType: 'programme', language: 'fr' }],
    })
    const renamed = await payload.update({
      collection: 'media',
      id: pdf.id,
      data: { publicFilename: `ajm-renomme-${tag}-b-2016.pdf` },
      overrideAccess: true,
      context,
    })
    expect(renamed.previousPublicFilenames?.map((r) => r.name)).toEqual([
      `ajm-renomme-${tag}-a-2016.pdf`,
    ])
    expect(before).toBe(`ajm-renomme-${tag}-2016.pdf`)

    // Le nom choisi par un autre fichier ne peut pas reprendre un ancien nom en préremplissage.
    const next = await createPdf(`renomme ${tag} a 2016.pdf`)
    expect(next.publicFilename).toBe(`ajm-renomme-${tag}-a-2016-2.pdf`)
  })

  it('supprime la vignette générée avec son PDF, jamais une image choisie à la main', async () => {
    const generated = await createImage(`ajm-vignette-${tag}-vignette.webp`, { alt: 'Vignette' })
    // Nom en « -vignette » mais image choisie à la main (sans marqueur) : jamais supprimée.
    const manual = await createImage(`expo-${tag}-vignette.webp`, { alt: 'Photo' })
    const withGenerated = await createPdf(`avec-vignette-${tag}.pdf`, { thumbnail: generated.id })
    await payload.update({
      collection: 'media',
      id: generated.id,
      data: { generatedFor: withGenerated.id },
      overrideAccess: true,
      context,
    })
    const withManual = await createPdf(`avec-photo-${tag}.pdf`, { thumbnail: manual.id })

    await payload.delete({
      collection: 'media',
      id: withGenerated.id,
      overrideAccess: true,
      context,
    })
    await payload.delete({ collection: 'media', id: withManual.id, overrideAccess: true, context })

    const left = await payload.find({
      collection: 'media',
      where: { id: { in: [generated.id, manual.id] } },
      depth: 0,
      overrideAccess: true,
    })
    expect(left.docs.map((d) => d.id)).toEqual([manual.id])
  })

  it('vignette remplacée : l’ancienne vignette générée est supprimée, une image choisie reste', async () => {
    const first = await createImage(`ajm-regen-${tag}-vignette.webp`, { alt: 'Vignette' })
    const pdf = await createPdf(`regeneree-${tag}.pdf`, { thumbnail: first.id })
    await payload.update({
      collection: 'media',
      id: first.id,
      data: { generatedFor: pdf.id },
      overrideAccess: true,
      context,
    })
    const chosen = await createImage(`affiche-${tag}.webp`, { alt: 'Affiche' })
    const second = await createImage(`ajm-regen-${tag}-vignette-2.webp`, { alt: 'Vignette' })

    // Générée → choisie à la main : la vignette générée part.
    await payload.update({
      collection: 'media',
      id: pdf.id,
      data: { thumbnail: chosen.id },
      overrideAccess: true,
      context,
    })
    // Choisie à la main → nouvelle vignette : l’image choisie reste.
    await payload.update({
      collection: 'media',
      id: pdf.id,
      data: { thumbnail: second.id },
      overrideAccess: true,
      context,
    })

    const left = await payload.find({
      collection: 'media',
      where: { id: { in: [first.id, chosen.id, second.id] } },
      depth: 0,
      sort: 'id',
      overrideAccess: true,
    })
    expect(left.docs.map((d) => d.id)).toEqual([chosen.id, second.id])
  })
})
