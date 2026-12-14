import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { ArticleBrief, ArticleLanguages } from '@/components/article/ArticleBrief'
import { Attribution } from '@/components/article/Attribution'
import { Gallery } from '@/components/article/Gallery'
import { RelatedPosts } from '@/components/article/RelatedPosts'
import { galleryLabels, RichContent } from '@/components/article/RichContent'
import {
  ARTICLE_DOCUMENTS_ID,
  ArticleDocumentsSection,
} from '@/components/documents/DocumentsSection'
import { HeroDocumentCard } from '@/components/documents/HeroDocumentCard'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { SiteShell } from '@/components/layout/SiteShell'
import { JsonLd } from '@/components/seo/JsonLd'
import { AJMIcon } from '@/components/ui/Icon'
import { MediaImage } from '@/components/ui/MediaImage'
import { availableLocales, indexableLocales, isOutdatedTranslation } from '@/lib/data/availability'
import { toGalleryImages } from '@/lib/data/gallery'
import { absoluteUrl, toImage } from '@/lib/data/media'
import {
  getAuthorProfile,
  getNewsStats,
  getPostBySlug,
  getProjectAttachments,
  getProjectIndexRefs,
  getRelatedPosts,
  getSiteSettings,
  getUntranslatedAttachmentRows,
} from '@/lib/data/queries'
import { getPostDocuments, getProjectDocuments } from '@/lib/documents/data'
import { formatDate, formatDateRange, isoDate, listSeparator } from '@/lib/format'
import { cx } from '@/lib/cx'
import { getDictionary, isLocale, localeMeta, type Locale } from '@/lib/i18n'
import { publicLocales } from '@/lib/i18n/public'
import { homePath, newsPath, postPath, projectPath, projectsPath } from '@/lib/i18n/routes'
import { PROJECT_PAGES_LIVE } from '@/lib/projects/pages'
import { projectLocaleState } from '@/lib/projects/view'
import { article, articleEvent, breadcrumb, documentNodes, graph, webPage } from '@/lib/seo/jsonld'
import { buildMetadata, ogImageFrom } from '@/lib/seo/metadata'
import type { Project } from '@/payload-types'

type Params = Promise<{ locale: string; slug: string }>

/** Rendu à la demande puis mis en cache (ISR, invalidation par tags Payload). */
export function generateStaticParams() {
  return []
}

function isSlug(value: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 200
}

async function load(locale: string, slug: string) {
  if (!isLocale(locale) || !isSlug(slug)) return null
  const post = await getPostBySlug(locale, slug)
  return post ? { locale, post } : null
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params
  const loaded = await load(locale, slug)
  if (!loaded) return {}
  const { post } = loaded
  const settings = await getSiteSettings(loaded.locale)
  // Hreflang : langues indexables seulement (relues et à jour, D4/D5). Traduction relue avant la
  // dernière modification du français : servie mais `noindex`.
  const indexable = indexableLocales(post)
  const noIndex = Boolean(post.seo?.noIndex) || isOutdatedTranslation(post, loaded.locale)
  const paths = Object.fromEntries(
    (noIndex ? [loaded.locale] : indexable).map((l) => [l, postPath(l, post.slug)]),
  )
  const metaTitle = post.seo?.metaTitle || post.title
  const description = post.seo?.metaDescription || post.excerpt
  return buildMetadata({
    locale: loaded.locale,
    title: `${metaTitle} — ${settings.siteName}`,
    description,
    paths,
    ogTitle: post.openGraph?.ogTitle || metaTitle,
    ogDescription: post.openGraph?.ogDescription || description,
    image: ogImageFrom(post.openGraph?.ogImage, post.featuredMedia, settings.defaultOgImage),
    type: 'article',
    noIndex,
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    siteName: settings.organizationName,
  })
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { locale: rawLocale, slug } = await params
  const loaded = await load(rawLocale, slug)
  if (!loaded) {
    // Article publié en français mais pas (encore) dans cette langue : redirection temporaire
    // vers l’original plutôt qu’une 404 (liens entrants, anciennes URL anglaises du site
    // WordPress). Temporaire : la version traduite prendra cette URL une fois relue (D4).
    if (isLocale(rawLocale) && rawLocale !== 'fr' && isSlug(slug)) {
      const original = await getPostBySlug('fr', slug)
      if (original) redirect(postPath('fr', original.slug))
    }
    notFound()
  }
  const { locale, post } = loaded
  const t = getDictionary(locale)

  const project: Project | null =
    typeof post.project === 'object' && post.project ? post.project : null
  const available = availableLocales(post)
  const alternates = Object.fromEntries(
    available.map((l) => [l, postPath(l, post.slug)]),
  ) as Partial<Record<Locale, string>>
  const relatedIds = (post.relatedPosts ?? []).map((r) => (typeof r === 'object' ? r.id : r))

  const authorUserId = typeof post.authorUser === 'object' ? post.authorUser?.id : post.authorUser
  const translated = locale !== 'fr'
  const [
    settings,
    related,
    stats,
    authorProfile,
    projectRefs,
    projectAttachments,
    untranslatedPost,
    untranslatedProject,
  ] = await Promise.all([
    getSiteSettings(locale),
    getRelatedPosts(locale, post.id, project?.id ?? null, relatedIds, 3),
    getNewsStats(locale),
    typeof authorUserId === 'number'
      ? getAuthorProfile(locale, authorUserId)
      : Promise.resolve(null),
    PROJECT_PAGES_LIVE && project ? getProjectIndexRefs() : Promise.resolve([]),
    // Projet actif seulement : ses PDF liés à cet article (`relatedPost`) s’affichent aussi ici.
    project ? getProjectAttachments(locale, project.id) : Promise.resolve(null),
    translated && post.attachments?.length
      ? getUntranslatedAttachmentRows('posts', post.id, locale)
      : Promise.resolve(null),
    translated && project
      ? getUntranslatedAttachmentRows('projects', project.id, locale)
      : Promise.resolve(null),
  ])
  // Page du projet servie dans la langue (D-06, §5.3) : fil d’Ariane et liens projet y mènent.
  const projectRef = project ? projectRefs.find((r) => r.id === project.id) : undefined
  const projectHref =
    project &&
    projectRef &&
    projectLocaleState(projectRef, publicLocales()).available.includes(locale)
      ? projectPath(locale, project.slug)
      : null
  // Documents : ceux de l’article, puis ceux du projet liés à lui (un seul fichier, aucun doublon).
  const untranslated = {
    titles: new Set([...(untranslatedPost?.titles ?? []), ...(untranslatedProject?.titles ?? [])]),
    descriptions: new Set([
      ...(untranslatedPost?.descriptions ?? []),
      ...(untranslatedProject?.descriptions ?? []),
    ]),
  }
  const documents = getPostDocuments(post, projectAttachments, locale, untranslated)
  const structuredDocs = documentNodes(documents, project)
  // « Tous les documents du projet » : page projet servie dans la langue, avec au moins un PDF.
  const projectDocumentsHref =
    projectHref && projectAttachments && getProjectDocuments(projectAttachments, locale).length
      ? `${projectHref}#documents`
      : null
  // Auteur nommé (D6) : le compte lié est prioritaire sur le texte libre.
  const author = authorProfile ?? (post.author?.trim() ? { name: post.author.trim() } : null)

  const path = postPath(locale, post.slug)
  const pageUrl = absoluteUrl(path)
  const featured = toImage(post.featuredMedia, 'large')
  const hasFeatured = Boolean(featured && !featured.isVideo)
  const ogImage = ogImageFrom(post.openGraph?.ogImage, post.featuredMedia, settings.defaultOgImage)
  const eventDates = post.eventStart
    ? formatDateRange(post.eventStart, post.eventEnd, locale)
    : null
  const published = formatDate(post.publishedAt, locale)
  const translation = locale === 'fr' ? null : post.translations?.[locale]
  const machineTranslated = Boolean(translation && !translation.manual)
  const publisher = post.publisher || settings.defaultPublisher || settings.organizationName
  const otherLocales = available.filter((l) => l !== locale)
  const projectCount = project ? (stats.byProject[project.id] ?? 0) : 0

  const galleryImages = toGalleryImages(post.gallery)

  const trail =
    project && projectHref
      ? [
          { label: t.nav.home, href: homePath(locale) },
          { label: t.nav.projects, href: projectsPath(locale) },
          { label: project.name, href: projectHref },
        ]
      : [
          { label: t.nav.home, href: homePath(locale) },
          { label: t.news.title, href: newsPath(locale) },
        ]
  const crumbs = [...trail, { label: post.title }]

  const brief = (idSuffix: string) => (
    <ArticleBrief
      post={post}
      project={project}
      projectCount={projectCount}
      projectHref={projectHref}
      projectDocumentsHref={projectDocumentsHref}
      locale={locale}
      idSuffix={idSuffix}
    />
  )

  return (
    <SiteShell locale={locale} alternates={alternates} current="news">
      <JsonLd
        data={graph(
          webPage({
            url: pageUrl,
            name: post.title,
            description: post.seo?.metaDescription || post.excerpt,
            locale,
            mainEntityId: `${pageUrl}#article`,
            breadcrumbId: `${pageUrl}#breadcrumb`,
            dateModified: post.updatedAt,
          }),
          article({
            post,
            locale,
            url: pageUrl,
            image: ogImage.url,
            description: post.seo?.metaDescription || post.excerpt,
            author,
          }),
          breadcrumb(
            [...trail.map((c) => ({ name: c.label, path: c.href })), { name: post.title, path }],
            `${pageUrl}#breadcrumb`,
          ),
          // Même `@id` que sur la page projet ; lien depuis l’`Event` d’édition, jamais depuis
          // l’`Article`.
          articleEvent({ post, url: pageUrl, image: ogImage.url, subjectOf: structuredDocs.ids }),
          structuredDocs.nodes,
        )}
      />

      <article>
        {/* Suite du bandeau bleu de l’en-tête. Avec une image principale, le bas du bandeau est
            plus haut pour que l’image vienne le chevaucher (maquette). */}
        <header className="on-brand bg-brand text-on-brand">
          <div
            className={cx(
              'page-container pt-[clamp(24px,3vw,40px)]',
              hasFeatured ? 'pb-[clamp(120px,14vw,190px)]' : 'pb-[clamp(44px,5vw,72px)]',
            )}
          >
            <div
              className={
                documents.length > 0
                  ? 'grid items-end gap-x-14 gap-y-7 min-[1000px]:grid-cols-[minmax(0,1fr)_400px]'
                  : undefined
              }
            >
              <div className="min-w-0">
                <Breadcrumb items={crumbs} label={t.news.breadcrumb} />
                {project ? (
                  <Link
                    href={projectHref ?? newsPath(locale, { projet: project.slug })}
                    className="mt-[clamp(28px,3.5vw,44px)] inline-flex min-h-8 items-center rounded-sm bg-accent px-3 text-label font-semibold text-on-accent transition-colors hover:bg-accent-hover"
                  >
                    {project.name}
                  </Link>
                ) : null}
                <h1
                  className={cx(
                    'max-w-[20ch] text-article text-white',
                    project ? 'mt-5' : 'mt-[clamp(28px,3.5vw,44px)]',
                  )}
                >
                  {post.title}
                </h1>
                {eventDates || post.location || published ? (
                  <dl className="icons-on-brand mt-7 flex flex-wrap gap-x-7 gap-y-2.5 text-base">
                    {eventDates ? (
                      <div className="flex items-center gap-2">
                        <dt>
                          <AJMIcon name="blank-calendar" size={22} label={t.article.dates} />
                        </dt>
                        <dd>
                          <time dateTime={isoDate(post.eventStart)}>{eventDates}</time>
                        </dd>
                      </div>
                    ) : null}
                    {post.location ? (
                      <div className="flex items-center gap-2">
                        <dt>
                          <AJMIcon name="location-pin-3" size={22} label={t.article.location} />
                        </dt>
                        <dd>{post.location}</dd>
                      </div>
                    ) : null}
                    {published ? (
                      <div className="flex items-center gap-2">
                        <dt className="flex items-center gap-2">
                          <AJMIcon name="news-paper" size={22} />
                          {t.article.published}
                        </dt>
                        <dd>
                          <time dateTime={isoDate(post.publishedAt)}>{published}</time>
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                ) : null}
                {otherLocales.length ? (
                  <p className="mt-5 text-body-s text-on-brand-muted">
                    {t.language.alsoAvailable}{' '}
                    {otherLocales.map((code, i) => (
                      <span key={code}>
                        {i > 0 ? listSeparator(locale) : null}
                        <Link
                          href={postPath(code, post.slug)}
                          hrefLang={localeMeta[code].hreflang}
                          lang={code}
                          dir={localeMeta[code].dir}
                          className="font-semibold text-white underline underline-offset-[3px]"
                        >
                          {localeMeta[code].nativeName}
                        </Link>
                      </span>
                    ))}
                  </p>
                ) : null}
                {machineTranslated ? (
                  <p className="icons-on-brand mt-5 flex max-w-3xl flex-wrap items-center gap-x-2 gap-y-1 rounded-md bg-white/12 px-4 py-3 text-body-s">
                    <AJMIcon name="dictionary-language-book" size={20} />
                    <span>{t.article.machineTranslated}</span>
                    <Link
                      href={postPath('fr', post.slug)}
                      hrefLang="fr"
                      className="font-semibold text-white underline underline-offset-[3px]"
                    >
                      {t.article.readOriginal}
                      <span className="visually-hidden"> ({localeMeta.fr.nativeName})</span>
                    </Link>
                  </p>
                ) : null}
              </div>
              {documents[0] ? (
                <HeroDocumentCard
                  doc={documents[0]}
                  total={documents.length}
                  listId={ARTICLE_DOCUMENTS_ID}
                  locale={locale}
                />
              ) : null}
            </div>
          </div>
        </header>

        {hasFeatured && featured ? (
          <figure className="page-container -mt-[clamp(96px,12vw,160px)]">
            <div className="relative aspect-[21/9] overflow-hidden rounded-lg bg-bg-subtle shadow-[0_0_0_6px_var(--color-bg)] max-[640px]:aspect-[4/3]">
              <MediaImage
                media={post.featuredMedia}
                size="large"
                sizes="(min-width: 1360px) 1240px, 92vw"
                fill
                priority
              />
            </div>
            {featured.caption || featured.credit ? (
              <figcaption className="mt-3 flex flex-wrap justify-between gap-x-6 gap-y-1 text-label font-normal text-fg-muted">
                {featured.caption ? <span>{featured.caption}</span> : null}
                {featured.credit ? <span className="ms-auto">{featured.credit}</span> : null}
              </figcaption>
            ) : null}
          </figure>
        ) : null}

        <div className="page-container grid gap-x-[clamp(32px,5vw,80px)] pt-[clamp(36px,4vw,56px)] pb-[clamp(52px,6vw,88px)] min-[981px]:grid-cols-[minmax(0,1fr)_320px]">
          <div className="max-w-[68ch] min-w-0">
            {post.excerpt ? (
              <p className="mb-6 text-[clamp(1.1875rem,1.1rem+0.35vw,1.3125rem)] leading-[1.5] font-medium">
                {post.excerpt}
              </p>
            ) : null}
            {/* Sous 980 px, l’encadré « En bref » suit le chapeau (la colonne latérale est masquée). */}
            <div className="mb-8 min-[981px]:hidden">{brief('flow')}</div>
            {post.richContent ? (
              <RichContent
                data={post.richContent as unknown as SerializedEditorState}
                locale={locale}
              />
            ) : null}
            {galleryImages.length ? (
              <section aria-labelledby="gallery-title" className="mt-[1.8em]">
                <h2
                  id="gallery-title"
                  className="mb-5 text-[clamp(1.75rem,1.4rem+1vw,2.125rem)] leading-[1.15]"
                >
                  {t.article.gallery}
                </h2>
                <Gallery images={galleryImages} labels={galleryLabels(locale)} />
              </section>
            ) : null}
            <ArticleDocumentsSection docs={documents} locale={locale} />
            <Attribution post={post} publisher={publisher} author={author} locale={locale} />
          </div>
          <aside className="hidden min-[981px]:block">
            <div className="sticky top-6 grid gap-4">
              {brief('aside')}
              <ArticleLanguages
                slug={post.slug}
                locale={locale}
                available={available}
                shownLocales={publicLocales()}
              />
            </div>
          </aside>
        </div>
      </article>

      <RelatedPosts posts={related} locale={locale} />
    </SiteShell>
  )
}
