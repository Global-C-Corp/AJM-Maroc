import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { ArticleBrief } from '@/components/article/ArticleBrief'
import { Attribution } from '@/components/article/Attribution'
import { Gallery } from '@/components/article/Gallery'
import { RelatedPosts } from '@/components/article/RelatedPosts'
import { RichContent } from '@/components/article/RichContent'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { SiteShell } from '@/components/layout/SiteShell'
import { JsonLd } from '@/components/seo/JsonLd'
import { AJMIcon } from '@/components/ui/Icon'
import { MediaImage } from '@/components/ui/MediaImage'
import { availableLocales } from '@/lib/data/availability'
import { toGalleryImages } from '@/lib/data/gallery'
import { toImage } from '@/lib/data/media'
import { getPostBySlug, getRelatedPosts, getSiteSettings } from '@/lib/data/queries'
import { formatDate, formatDateRange, isoDate } from '@/lib/format'
import { getDictionary, isLocale, localeMeta, type Locale } from '@/lib/i18n'
import { homePath, newsPath, postPath } from '@/lib/i18n/routes'
import { articleJsonLd, breadcrumbJsonLd, eventJsonLd } from '@/lib/seo/jsonld'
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
  const available = availableLocales(post)
  const metaTitle = post.seo?.metaTitle || post.title
  const description = post.seo?.metaDescription || post.excerpt
  return buildMetadata({
    locale: loaded.locale,
    title: `${metaTitle} — ${settings.siteName}`,
    description,
    paths: Object.fromEntries(available.map((l) => [l, postPath(l, post.slug)])),
    ogTitle: post.openGraph?.ogTitle || metaTitle,
    ogDescription: post.openGraph?.ogDescription || description,
    image: ogImageFrom(post.openGraph?.ogImage, post.featuredMedia, settings.defaultOgImage),
    type: 'article',
    noIndex: Boolean(post.seo?.noIndex),
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    siteName: settings.organizationName,
  })
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { locale: rawLocale, slug } = await params
  const loaded = await load(rawLocale, slug)
  if (!loaded) notFound()
  const { locale, post } = loaded
  const t = getDictionary(locale)

  const project: Project | null =
    typeof post.project === 'object' && post.project ? post.project : null
  const available = availableLocales(post)
  const alternates = Object.fromEntries(
    available.map((l) => [l, postPath(l, post.slug)]),
  ) as Partial<Record<Locale, string>>
  const relatedIds = (post.relatedPosts ?? []).map((r) => (typeof r === 'object' ? r.id : r))

  const [settings, related] = await Promise.all([
    getSiteSettings(locale),
    getRelatedPosts(locale, post.id, project?.id ?? null, relatedIds, 3),
  ])

  const path = postPath(locale, post.slug)
  const featured = toImage(post.featuredMedia, 'large')
  const ogImage = ogImageFrom(post.openGraph?.ogImage, post.featuredMedia, settings.defaultOgImage)
  const eventDates = post.eventStart
    ? formatDateRange(post.eventStart, post.eventEnd, locale)
    : null
  const published = formatDate(post.publishedAt, locale)
  const translation = locale === 'fr' ? null : post.translations?.[locale]
  const machineTranslated = Boolean(translation && !translation.manual)
  const publisher = post.publisher || settings.defaultPublisher || settings.organizationName

  const galleryImages = toGalleryImages(post.gallery)

  const crumbs = [
    { label: t.nav.home, href: homePath(locale) },
    { label: t.news.title, href: newsPath(locale) },
    { label: post.title },
  ]

  return (
    <SiteShell locale={locale} alternates={alternates} current="news">
      <JsonLd
        data={[
          articleJsonLd({
            post,
            locale,
            path,
            settings,
            image: ogImage.url,
            description: post.seo?.metaDescription || post.excerpt,
          }),
          breadcrumbJsonLd([
            { name: t.nav.home, path: homePath(locale) },
            { name: t.news.title, path: newsPath(locale) },
            { name: post.title, path },
          ]),
          ...[eventJsonLd({ post, path, image: ogImage.url })].filter((x) => x !== null),
        ]}
      />

      <article>
        <header className="bg-bg-muted">
          <div className="page-container pt-8 pb-10 md:pb-12">
            <Breadcrumb items={crumbs} label={t.news.breadcrumb} />
            <div className="mt-8 max-w-4xl">
              {project ? (
                <Link
                  href={newsPath(locale, { projet: project.slug })}
                  className="inline-flex w-fit items-center rounded-full bg-bg-subtle px-3 py-1 text-label font-semibold text-brand-strong hover:bg-blue-ribbon-100"
                >
                  {project.name}
                </Link>
              ) : null}
              <h1 className="mt-4 text-display-l text-deep">{post.title}</h1>
              {eventDates || post.location || published ? (
                <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-body-s text-fg-muted">
                  {eventDates ? (
                    <li className="flex items-center gap-2">
                      <AJMIcon name="calendar-mark" size={20} label={t.article.dates} />
                      <time dateTime={isoDate(post.eventStart)}>{eventDates}</time>
                    </li>
                  ) : null}
                  {post.location ? (
                    <li className="flex items-center gap-2">
                      <AJMIcon name="location-pin-3" size={20} label={t.article.location} />
                      {post.location}
                    </li>
                  ) : null}
                  {published ? (
                    <li className="flex items-center gap-2">
                      <AJMIcon name="news-paper" size={20} label={t.article.published} />
                      <time dateTime={isoDate(post.publishedAt)}>{published}</time>
                    </li>
                  ) : null}
                </ul>
              ) : null}
              {machineTranslated ? (
                <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-border bg-surface px-4 py-3 text-body-s">
                  <AJMIcon name="dictionary-language-book" size={20} />
                  <span>{t.article.machineTranslated}</span>
                  <Link
                    href={postPath('fr', post.slug)}
                    hrefLang="fr"
                    className="font-semibold text-brand-strong underline underline-offset-4"
                  >
                    {t.article.readOriginal}
                    <span className="visually-hidden"> ({localeMeta.fr.nativeName})</span>
                  </Link>
                </p>
              ) : null}
            </div>
          </div>
        </header>

        {featured && !featured.isVideo ? (
          <figure className="page-container mt-8 md:mt-10">
            <div className="overflow-hidden rounded-lg bg-bg-subtle">
              <MediaImage
                media={post.featuredMedia}
                size="large"
                sizes="(min-width: 1240px) 1240px, 100vw"
                className="h-auto max-h-[38rem] w-full object-cover"
                priority
              />
            </div>
            {featured.caption || featured.credit ? (
              <figcaption className="mt-3 text-body-s text-fg-muted">
                {featured.caption}
                {featured.caption && featured.credit ? ' — ' : null}
                {featured.credit}
              </figcaption>
            ) : null}
          </figure>
        ) : null}

        <div className="page-container grid gap-10 section-pad lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          {post.excerpt ? (
            <p className="max-w-(--container-prose) text-body-l font-medium text-deep lg:col-start-1">
              {post.excerpt}
            </p>
          ) : null}
          <ArticleBrief
            post={post}
            project={project}
            locale={locale}
            available={available}
            className="lg:col-start-2 lg:row-span-3 lg:row-start-1"
          />
          <div className="max-w-(--container-prose) min-w-0 lg:col-start-1">
            {post.richContent ? (
              <RichContent
                data={post.richContent as unknown as SerializedEditorState}
                locale={locale}
              />
            ) : null}
            {galleryImages.length ? (
              <section aria-labelledby="gallery-title" className="mt-12">
                <h2 id="gallery-title" className="font-heading text-h2 text-deep">
                  {t.article.gallery}
                </h2>
                <Gallery
                  images={galleryImages}
                  labels={{
                    open: t.media.openImage,
                    close: t.media.close,
                    previous: t.media.previous,
                    next: t.media.next,
                    position: t.media.position,
                  }}
                />
              </section>
            ) : null}
            <Attribution post={post} publisher={publisher} locale={locale} />
          </div>
        </div>
      </article>

      <RelatedPosts posts={related} locale={locale} />
    </SiteShell>
  )
}
