import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { type JSXConvertersFunction, RichText } from '@payloadcms/richtext-lexical/react'
import Image from 'next/image'
import { Fragment } from 'react'

import { availableLocales } from '@/lib/data/availability'
import { toGalleryImages } from '@/lib/data/gallery'
import { toImage } from '@/lib/data/media'
import { embedProviders, resolveEmbed, videoProviders } from '@/lib/embeds'
import { getDictionary, type Locale } from '@/lib/i18n'
import { isolateLtr } from '@/lib/i18n/bidi'
import { localeMeta } from '@/lib/i18n/config'
import { postPath } from '@/lib/i18n/routes'
import type { EmbedBlock, GalleryBlock, Post, ProgrammeBlock, VideoBlock } from '@/payload-types'

import { ExternalEmbed } from './ExternalEmbed'
import { Gallery } from './Gallery'

type Props = { data: SerializedEditorState; locale: Locale }

const SAFE_HREF = /^(https?:|mailto:|tel:|\/|#)/i

/** Libellés de la galerie et de sa visionneuse. */
export function galleryLabels(locale: Locale) {
  const t = getDictionary(locale)
  return {
    open: t.media.openImage,
    close: t.media.close,
    previous: t.media.previous,
    next: t.media.next,
    position: t.media.position,
    hint: t.article.galleryHint,
    more: t.article.galleryMore,
  }
}

/**
 * Rendu serveur du contenu riche (Lexical) : paragraphes, H2/H3, listes, citations, liens,
 * images, galeries, programmes, vidéos et contenus intégrés (chargés après clic).
 */
export function RichContent({ data, locale }: Props) {
  const t = getDictionary(locale)
  const embedLabels = {
    load: t.media.loadExternal,
    play: t.media.play,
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
    const rtl = localeMeta[locale].dir === 'rtl'
    return {
      ...defaultConverters,
      // Page RTL : e-mails, URL et téléphones isolés en LTR (ordre des caractères préservé).
      text: (args) => {
        const base = defaultConverters.text
        const render = (node: typeof args.node) =>
          typeof base === 'function' ? base({ ...args, node }) : node.text
        const parts = rtl ? isolateLtr(args.node.text) : []
        if (!parts.some((part) => typeof part === 'object')) return render(args.node)
        return parts.map((part, i) => {
          const rendered = render({
            ...args.node,
            text: typeof part === 'string' ? part : part.ltr,
          })
          return typeof part === 'string' ? (
            <Fragment key={i}>{rendered}</Fragment>
          ) : (
            <span key={i} dir="ltr">
              {rendered}
            </span>
          )
        })
      },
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
            <figure>
              <video
                controls
                preload="metadata"
                className="w-full rounded-lg bg-deep"
                aria-label={image.alt || t.media.video}
              >
                <source src={image.src} type={image.mimeType ?? undefined} />
              </video>
              {image.caption ? <figcaption>{image.caption}</figcaption> : null}
            </figure>
          )
        }
        return (
          <figure>
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes="(min-width: 1024px) 720px, 100vw"
              className="h-auto w-full rounded-lg"
            />
            {image.caption || image.credit ? (
              <figcaption>
                {image.caption}
                {image.caption && image.credit ? ' — ' : null}
                {image.credit}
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
            labels={galleryLabels(locale)}
          />
        ),
        programme: ({ node }: { node: { fields: ProgrammeBlock } }) => {
          const items = node.fields.items ?? []
          if (!items.length) return null
          return (
            <ol className="prog">
              {items.map((item, i) => (
                <li key={item.id ?? i}>
                  <span className="prog-time" dir="ltr">
                    {item.time}
                  </span>
                  <span className="whitespace-pre-line">{item.text}</span>
                </li>
              ))}
            </ol>
          )
        },
        video: ({ node }: { node: { fields: VideoBlock } }) => {
          const f = node.fields
          if (f.source === 'file') {
            const video = toImage(f.file)
            if (!video?.isVideo) return null
            return (
              <figure>
                <video
                  controls
                  preload="metadata"
                  className="w-full rounded-lg bg-deep"
                  aria-label={f.title}
                >
                  <source src={video.src} type={video.mimeType ?? undefined} />
                </video>
                {f.caption ? <figcaption>{f.caption}</figcaption> : null}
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
