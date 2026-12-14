import { beforeAll, describe, expect, it } from 'vitest'

import type { Post, Project } from '@/payload-types'

beforeAll(() => {
  process.env.NEXT_PUBLIC_SITE_URL = 'https://ajm-maroc.org'
})

const load = () => import('@/lib/seo/jsonld')

const project = (overrides: Partial<Project> = {}): Project =>
  ({
    id: 1,
    name: 'Jewish Days',
    slug: 'jewish-days',
    schemaType: 'Project',
    description: 'Texte des cartes.',
    indexOverride: 'auto',
    updatedAt: '2026-01-01T00:00:00.000Z',
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }) as Project

const post = (overrides: Partial<Post> = {}): Post =>
  ({
    id: 7,
    title: 'Jewish Days à Tanger',
    slug: 'jewish-days-tanger',
    status: 'published',
    project: project({ schemaType: 'EventSeries' }),
    publishedAt: '2022-03-05T12:00:00.000Z',
    updatedAt: '2022-03-06T12:00:00.000Z',
    createdAt: '2022-03-05T12:00:00.000Z',
    ...overrides,
  }) as Post

describe('identifiants (D19)', () => {
  it('@id projet toujours sur l’URL française avec barre finale', async () => {
    const { projectId, ORG_ID, WEBSITE_ID } = await import('@/lib/seo/ids')
    expect(projectId('jewish-days')).toBe('https://ajm-maroc.org/projets/jewish-days/#projet')
    expect(ORG_ID()).toBe('https://ajm-maroc.org/#organization')
    expect(WEBSITE_ID()).toBe('https://ajm-maroc.org/#website')
  })
})

describe('serializeJsonLd', () => {
  it('aucun « < » brut : impossible de fermer la balise script', async () => {
    const { serializeJsonLd } = await load()
    const out = serializeJsonLd({ name: '</script><script>alert(1)</script><!--' })
    expect(out).not.toContain('<')
    expect(JSON.parse(out)).toEqual({ name: '</script><script>alert(1)</script><!--' })
  })
})

describe('organization', () => {
  it('valeurs §6.2, sameAs limité aux profils renseignés', async () => {
    const { organization } = await load()
    const org = organization({
      organizationLogo: null,
      socialProfiles: [
        { platform: 'facebook', url: 'https://www.facebook.com/ajm' },
        { platform: 'x', url: 'javascript:alert(1)' },
      ] as never,
    })
    expect(org).toMatchObject({
      '@type': 'NGO',
      '@id': 'https://ajm-maroc.org/#organization',
      name: 'Association Les Amis du Judaïsme Marocain',
      alternateName: ['AJM', 'AAJM', 'Association des amis du judaïsme marocain'],
      telephone: '+212537708452',
      email: 'ajm.maroc@hotmail.com',
      foundingDate: '2016',
      address: {
        '@type': 'PostalAddress',
        streetAddress: '8 rue Abou Inane',
        postalCode: '10000',
        addressLocality: 'Rabat',
        addressCountry: 'MA',
      },
      sameAs: ['https://www.facebook.com/ajm'],
    })
    expect(org).not.toHaveProperty('logo')
  })

  it('téléphone et e-mail suivent les Réglages ; faits de la mission en repli', async () => {
    const { organization, ORGANIZATION } = await load()
    const base = { organizationLogo: null, socialProfiles: [] }
    expect(
      organization({ ...base, contact: { phone: '+212 5 00 00 00 00', email: 'a@example.org' } }),
    ).toMatchObject({ telephone: '+212 5 00 00 00 00', email: 'a@example.org' })
    expect(organization({ ...base, contact: { phone: ' ', email: null } })).toMatchObject({
      telephone: ORGANIZATION.telephone,
      email: ORGANIZATION.email,
    })
  })

  it('aucun sameAs sans profil', async () => {
    const { organization } = await load()
    expect(organization({ organizationLogo: null, socialProfiles: [] })).not.toHaveProperty(
      'sameAs',
    )
  })
})

describe('projectEntity', () => {
  const url = 'https://ajm-maroc.org/en/projects/jewish-days/'

  it('EventSeries : lieux, organisateur, une étape = un Event (url de source sinon rien)', async () => {
    const { projectEntity } = await load()
    const [entity] = projectEntity({
      locale: 'en',
      url,
      project: project({
        schemaType: 'EventSeries',
        definition: '  Définition   courte. ',
        facts: {
          since: '2022-03-01T12:00:00.000Z',
          places: [{ name: 'Tanger', city: 'Tanger', country: 'MA' }],
        },
        milestones: [
          {
            date: '2022-03-01T12:00:00.000Z',
            endDate: '2022-03-03T12:00:00.000Z',
            place: 'Tanger',
            title: 'Jewish Days 2022',
            sourceUrl: 'https://example.org/source',
          },
          { date: '2023-03-01T12:00:00.000Z', title: 'Jewish Days 2023' },
        ],
      }),
    })
    expect(entity).toMatchObject({
      '@type': 'EventSeries',
      '@id': 'https://ajm-maroc.org/projets/jewish-days/#projet',
      description: 'Définition courte.',
      url,
      startDate: '2022-03-01',
      organizer: { '@id': 'https://ajm-maroc.org/#organization' },
      location: [
        {
          '@type': 'Place',
          name: 'Tanger',
          address: { '@type': 'PostalAddress', addressLocality: 'Tanger', addressCountry: 'MA' },
        },
      ],
    })
    const sub = entity.subEvent as Array<Record<string, unknown>>
    expect(sub).toHaveLength(2)
    expect(sub[0]).toMatchObject({
      '@type': 'Event',
      startDate: '2022-03-01',
      endDate: '2022-03-03',
      url: 'https://example.org/source',
    })
    expect(sub[1]).not.toHaveProperty('url')
    expect(sub[1]).not.toHaveProperty('location')
  })

  it('étape liée à un article public : URL de l’article (langue de la page, sinon FR)', async () => {
    const { projectEntity } = await load()
    const linked = post({
      translations: { en: { reviewedAt: '2026-01-01T00:00:00.000Z' } } as never,
    })
    const frOnly = post({ slug: 'fr-seulement', translations: {} as never })
    const draft = post({ slug: 'brouillon', status: 'draft' })
    const [entity] = projectEntity({
      locale: 'en',
      url,
      project: project({
        schemaType: 'EventSeries',
        milestones: [
          { date: '2022-03-01', title: 'A', post: linked },
          { date: '2023-03-01', title: 'B', post: frOnly },
          { date: '2024-03-01', title: 'C', post: draft },
        ],
      }),
    })
    const urls = (entity.subEvent as Array<Record<string, unknown>>).map((e) => e.url)
    expect(urls).toEqual([
      'https://ajm-maroc.org/en/news/jewish-days-tanger/',
      'https://ajm-maroc.org/actualites/fr-seulement/',
      undefined,
    ])
  })

  it('Project : organisation parente, description de repli = texte des cartes', async () => {
    const { projectEntity } = await load()
    const [entity] = projectEntity({ locale: 'fr', url, project: project({ slug: 'madem' }) })
    expect(entity).toMatchObject({
      '@type': 'Project',
      '@id': 'https://ajm-maroc.org/projets/madem/#projet',
      description: 'Texte des cartes.',
      parentOrganization: { '@id': 'https://ajm-maroc.org/#organization' },
    })
    expect(entity).not.toHaveProperty('funder')
    expect(entity).not.toHaveProperty('sponsor')
  })

  it('Course : fournisseur et session (mode, lieu, horaires)', async () => {
    const { projectEntity } = await load()
    const [entity] = projectEntity({
      locale: 'fr',
      url,
      project: project({
        schemaType: 'Course',
        courseDetails: { mode: 'mixed', place: 'Rabat', schedule: 'Le mardi' },
      }),
    })
    expect(entity).toMatchObject({
      '@type': 'Course',
      provider: { '@id': 'https://ajm-maroc.org/#organization' },
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'Blended',
        location: 'Rabat',
        courseSchedule: { '@type': 'Schedule', description: 'Le mardi' },
      },
    })
  })

  it('Course sans détail : pas de session vide', async () => {
    const { projectEntity } = await load()
    const [entity] = projectEntity({
      locale: 'fr',
      url,
      project: project({ schemaType: 'Course' }),
    })
    expect(entity).not.toHaveProperty('hasCourseInstance')
  })

  it('Édition : ItemList de Book seulement si des publications existent', async () => {
    const { projectEntity } = await load()
    const nodes = projectEntity({
      locale: 'fr',
      url,
      project: project({
        slug: 'edition',
        hasPublications: true,
        publications: [{ title: 'Livre', isbn: '978-2-00-000000-0', datePublished: '2020-01-01' }],
      }),
    })
    expect(nodes).toHaveLength(2)
    expect(nodes[1]).toMatchObject({
      '@type': 'ItemList',
      about: { '@id': 'https://ajm-maroc.org/projets/edition/#projet' },
      itemListElement: [
        { position: 1, item: { '@type': 'Book', name: 'Livre', datePublished: '2020-01-01' } },
      ],
    })
    expect(
      projectEntity({ locale: 'fr', url, project: project({ hasPublications: true }) }),
    ).toHaveLength(1)
  })
})

describe('article (D16)', () => {
  const url = 'https://ajm-maroc.org/actualites/jewish-days-tanger/'

  it('Article : about → @id du projet (URL FR), éditeur = organisation', async () => {
    const { article } = await load()
    const node = article({ post: post(), locale: 'fr', url, image: 'https://img', author: null })
    expect(node).toMatchObject({
      '@type': 'Article',
      headline: 'Jewish Days à Tanger',
      inLanguage: 'fr',
      about: { '@id': 'https://ajm-maroc.org/projets/jewish-days/#projet' },
      publisher: { '@id': 'https://ajm-maroc.org/#organization' },
      author: { '@id': 'https://ajm-maroc.org/#organization' },
      datePublished: '2022-03-05T12:00:00.000Z',
      dateModified: '2022-03-06T12:00:00.000Z',
    })
  })

  it('auteur nommé → Person', async () => {
    const { article } = await load()
    const node = article({
      post: post(),
      locale: 'fr',
      url,
      image: 'x',
      author: { name: 'Nom Prénom', jobTitle: 'Chargé de projet' },
    })
    expect(node.author).toEqual({
      '@type': 'Person',
      name: 'Nom Prénom',
      jobTitle: 'Chargé de projet',
    })
  })
})

describe('articleEvent (D7/D16)', () => {
  const url = 'https://ajm-maroc.org/actualites/jewish-days-tanger/'

  it('Event avec superEvent si le projet est une EventSeries', async () => {
    const { articleEvent } = await load()
    const node = articleEvent({
      post: post({
        isEvent: true,
        eventStart: '2022-03-01T09:00:00.000Z',
        eventCity: 'Tanger',
        eventCountry: 'MA',
        eventPublicAccess: true,
      }),
      url,
      image: 'x',
    })
    expect(node).toMatchObject({
      '@type': 'Event',
      superEvent: { '@id': 'https://ajm-maroc.org/projets/jewish-days/#projet' },
      location: {
        '@type': 'Place',
        name: 'Tanger',
        publicAccess: true,
        address: { addressLocality: 'Tanger', addressCountry: 'MA' },
      },
    })
  })

  it('pas de superEvent pour un projet non EventSeries', async () => {
    const { articleEvent } = await load()
    const node = articleEvent({
      post: post({
        project: project({ schemaType: 'Project' }),
        isEvent: true,
        eventStart: '2022-03-01T09:00:00.000Z',
        location: 'Musée',
      }),
      url,
      image: 'x',
    })
    expect(node).not.toBeNull()
    expect(node).not.toHaveProperty('superEvent')
  })

  it('aucun Event sans case « événement », sans date ou sans lieu physique', async () => {
    const { articleEvent } = await load()
    const base = { eventStart: '2022-03-01T09:00:00.000Z', eventCity: 'Tanger' }
    expect(articleEvent({ post: post({ ...base, isEvent: false }), url, image: 'x' })).toBeNull()
    expect(
      articleEvent({ post: post({ isEvent: true, eventCity: 'Tanger' }), url, image: 'x' }),
    ).toBeNull()
    expect(
      articleEvent({
        post: post({ isEvent: true, eventStart: '2022-03-01T09:00:00.000Z' }),
        url,
        image: 'x',
      }),
    ).toBeNull()
  })
})

describe('graph / itemList', () => {
  it('un seul document, nœuds vides retirés', async () => {
    const { graph, itemList } = await load()
    const doc = graph({ '@type': 'WebPage' }, null, itemList([]), [{ '@type': 'Thing' }])
    expect(doc).toEqual({
      '@context': 'https://schema.org',
      '@graph': [{ '@type': 'WebPage' }, { '@type': 'Thing' }],
    })
  })

  it('itemList décroissante, positions à partir de 1', async () => {
    const { itemList } = await load()
    expect(
      itemList([
        { name: 'B', url: 'https://b' },
        { name: 'A', url: 'https://a' },
      ]),
    ).toMatchObject({
      itemListOrder: 'https://schema.org/ItemListOrderDescending',
      itemListElement: [
        { position: 1, name: 'B' },
        { position: 2, name: 'A' },
      ],
    })
  })
})

describe('interdits', () => {
  it('aucun FAQPage ni HowTo dans les builders', async () => {
    const { readFileSync } = await import('node:fs')
    const source = readFileSync('src/lib/seo/jsonld.ts', 'utf8')
    expect(source).not.toMatch(/'FAQPage'|"FAQPage"|'HowTo'|"HowTo"/)
  })
})

describe('documents PDF (DigitalDocument)', () => {
  const doc = (overrides: Record<string, unknown> = {}) =>
    ({
      key: 'doc-7',
      mediaId: 7,
      url: '/documents/ajm-madem-voyage-etude-2018.pdf',
      publicFilename: 'ajm-madem-voyage-etude-2018.pdf',
      title: 'Voyage d’étude 2018',
      titleLang: null,
      description: '  Programme   jour par jour. ',
      descriptionLang: null,
      documentType: 'brochure',
      typeLabel: 'Brochure',
      filesize: 3_200_000,
      sizeLabel: '3,2 Mo',
      language: 'fr',
      languageLabel: 'Français',
      hreflang: 'fr',
      dateLabel: 'Juin 2018',
      dateISO: '2018-06',
      year: '2018',
      related: null,
      relatedPostId: null,
      projectSlug: 'madem',
      thumbnail: null,
      searchVisibility: 'index',
      ...overrides,
    }) as import('@/lib/documents/data').DocumentView

  it('@id = URL publique, lié au projet et à l’organisation', async () => {
    const { digitalDocument } = await load()
    const { documentUrl } = await import('@/lib/seo/ids')
    expect(documentUrl('ajm-x.pdf')).toBe('https://ajm-maroc.org/documents/ajm-x.pdf')
    expect(digitalDocument(doc(), { slug: 'madem' })).toEqual({
      '@type': 'DigitalDocument',
      '@id': 'https://ajm-maroc.org/documents/ajm-madem-voyage-etude-2018.pdf',
      url: 'https://ajm-maroc.org/documents/ajm-madem-voyage-etude-2018.pdf',
      name: 'Voyage d’étude 2018',
      description: 'Programme jour par jour.',
      encodingFormat: 'application/pdf',
      inLanguage: 'fr',
      datePublished: '2018-06',
      about: { '@id': 'https://ajm-maroc.org/projets/madem/#projet' },
      publisher: { '@id': 'https://ajm-maroc.org/#organization' },
    })
  })

  it('omet description et date vides ; aucun nœud pour un document noindex', async () => {
    const { digitalDocument, documentNodes } = await load()
    const node = digitalDocument(doc({ description: null, dateISO: null }), null)
    expect(node).not.toHaveProperty('description')
    expect(node).not.toHaveProperty('datePublished')
    expect(node).not.toHaveProperty('about')
    expect(Object.values(node ?? {})).not.toContain(undefined)
    expect(digitalDocument(doc({ searchVisibility: 'noindex' }), null)).toBeNull()
    const { nodes, ids } = documentNodes(
      [doc(), doc({ publicFilename: 'ajm-c.pdf', searchVisibility: 'noindex' })],
      { slug: 'madem' },
    )
    expect(nodes).toHaveLength(1)
    expect(ids).toEqual(['https://ajm-maroc.org/documents/ajm-madem-voyage-etude-2018.pdf'])
  })

  it('subjectOf sur l’entité projet (tout schemaType) et sur l’Event d’édition', async () => {
    const { projectEntity, articleEvent, article } = await load()
    const ids = ['https://ajm-maroc.org/documents/ajm-x.pdf']
    for (const schemaType of ['Project', 'EventSeries', 'Course'] as const) {
      const [entity] = projectEntity({
        project: project({ schemaType }),
        locale: 'fr',
        url: 'https://ajm-maroc.org/projets/jewish-days/',
        subjectOf: ids,
      })
      expect(entity.subjectOf).toEqual([{ '@id': ids[0] }])
    }
    const [plain] = projectEntity({
      project: project(),
      locale: 'fr',
      url: 'https://ajm-maroc.org/projets/jewish-days/',
    })
    expect(plain).not.toHaveProperty('subjectOf')
    const event = articleEvent({
      post: post({ isEvent: true, eventStart: '2022-03-05T12:00:00.000Z', location: 'Tanger' }),
      url: 'https://ajm-maroc.org/actualites/jewish-days-tanger/',
      image: 'https://ajm-maroc.org/og.png',
      subjectOf: ids,
    })
    expect(event?.subjectOf).toEqual([{ '@id': ids[0] }])
    const node = article({
      post: post(),
      locale: 'fr',
      url: 'https://ajm-maroc.org/actualites/jewish-days-tanger/',
      image: 'https://ajm-maroc.org/og.png',
    })
    expect(JSON.stringify(node)).not.toContain('/documents/')
  })
})
