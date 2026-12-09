import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { type JSXConvertersFunction, RichText } from '@payloadcms/richtext-lexical/react'
import Image from 'next/image'

import { availableLocales } from '@/lib/data/availability'
import { toGalleryImages } from '@/lib/data/gallery'
import { toImage } from '@/lib/data/media'
import { embedProviders, resolveEmbed, videoProviders } from '@/lib/embeds'
import { getDictionary, type Locale } from '@/lib/i18n'
import { postPath } from '@/lib/i18n/routes'
import type { EmbedBlock, GalleryBlock, Post, VideoBlock } from '@/payload-types'

import { ExternalEmbed } from './ExternalEmbed'
import { Gallery } from './Gallery'

type Props = { data: SerializedEditorState; locale: Locale }

const SAFE_HREF = /^(https?:|mailto:|tel:|\/|#)/i

/**
 * Rendu serveur du contenu riche (Lexical) : paragraphes, H2/H3, listes, citations, liens,
 * images, galeries, vidéos et contenus intégrés (chargés après clic).
 */
export function RichContent({ data, locale }: Props) {
  const t = getDictionary(locale)
  const embedLabels = {
    load: t.media.loadExternal,
    notice: t.media.externalNotice,
    open: t.media.openExternal,
    external: t.media.externalContent,
    newTab: t.common.externalLink,
  }

  const converters: JSXConvertersFunction = ({ defaultConverters }) => {
    /** Lien interne vers une publication : version de la locale courante si disponible, sinon l’original FR. */
    const internalHref = (doc: unknown): string => {
      const ref = doc as { relationTo?: string; value?: unknown } | null
      if (!ref || ref.relationTo !== 'posts' || typeof ref.value !== 'object' || !ref.value)
        return ''
      const post = ref.value as Post
      if (!post.slug || post.status !== 'published') return ''
      const target = availableLocales(post).includes(locale) ? locale : 'fr'
      return postPath(target, post.slug)
    }
    return {
      ...defaultConverters,
      link: ({ node, nodesToJSX }) => {
        const children = nodesToJSX({ nodes: node.children })
        const fields = node.fields
        const href = fields.linkType === 'internal' ? internalHref(fields.doc) : (fields.url ?? '')
        if (!href || !SAFE_HREF.test(href)) return <>{children}</>
        const external = /^https?:/i.test(href)
        return (
          <a
            href={href}
            {...(fields.newTab || external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {children}
            {fields.newTab || external ? (
              <span className="visually-hidden"> {t.common.externalLink}</span>
            ) : null}
          </a>
        )
      },
      autolink: ({ node, nodesToJSX }) => {
        const href = node.fields.url ?? ''
        const children = nodesToJSX({ nodes: node.children })
        if (!SAFE_HREF.test(href)) return <>{children}</>
        return (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {children}
            <span className="visually-hidden"> {t.common.externalLink}</span>
          </a>
        )
      },
      upload: ({ node }) => {
        const image = toImage(node.value, 'large')
        if (!image) return null
        if (image.isVideo) {
          return (
            <figure className="my-10">
              <video
                controls
                preload="metadata"
                className="w-full rounded-md bg-deep"
                aria-label={image.alt || t.media.video}
              >
                <source src={image.src} type={image.mimeType ?? undefined} />
              </video>
              {image.caption ? (
                <figcaption className="mt-3 text-body-s text-fg-muted">{image.caption}</figcaption>
              ) : null}
            </figure>
          )
        }
        return (
          <figure className="my-10">
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes="(min-width: 1024px) 720px, 100vw"
              className="h-auto w-full rounded-md"
            />
            {image.caption || image.credit ? (
              <figcaption className="mt-3 text-body-s text-fg-muted">
                {image.caption}
                {image.caption && image.credit ? ' — ' : null}
                {image.credit ? <span className="text-fg-muted">{image.credit}</span> : null}
              </figcaption>
            ) : null}
          </figure>
        )
      },
      blocks: {
        gallery: ({ node }: { node: { fields: GalleryBlock } }) => (
          <Gallery
            images={toGalleryImages(node.fields.images)}
            caption={node.fields.caption}
            labels={{
              open: t.media.openImage,
              close: t.media.close,
              previous: t.media.previous,
              next: t.media.next,
              position: t.media.position,
            }}
          />
        ),
        video: ({ node }: { node: { fields: VideoBlock } }) => {
          const f = node.fields
          if (f.source === 'file') {
            const video = toImage(f.file)
            if (!video?.isVideo) return null
            return (
              <figure className="my-10">
                <video
                  controls
                  preload="metadata"
                  className="w-full rounded-md bg-deep"
                  aria-label={f.title}
                >
                  <source src={video.src} type={video.mimeType ?? undefined} />
                </video>
                {f.caption ? (
                  <figcaption className="mt-3 text-body-s text-fg-muted">{f.caption}</figcaption>
                ) : null}
              </figure>
            )
          }
          const embed = resolveEmbed(f.url, videoProviders)
          if (!embed) return null
          return (
            <ExternalEmbed
              embedUrl={embed.src}
              originalUrl={embed.original}
              provider={embed.provider.name}
              title={f.title}
              caption={f.caption}
              labels={embedLabels}
            />
          )
        },
        embed: ({ node }: { node: { fields: EmbedBlock } }) => {
          const f = node.fields
          const embed = resolveEmbed(f.url, embedProviders)
          if (!embed) return null
          return (
            <ExternalEmbed
              embedUrl={embed.src}
              originalUrl={embed.original}
              provider={embed.provider.name}
              title={f.title}
              aspectRatio={f.aspectRatio}
              caption={f.caption}
              labels={embedLabels}
            />
          )
        },
      },
    }
  }

  return (
    <RichText
      data={data}
      converters={converters}
      className="prose-ajm"
      disableIndent
      disableTextAlign
    />
  )
}
