import Image from 'next/image'

import { cx } from '@/lib/cx'
import type { DocumentView } from '@/lib/documents/data'
import { plural } from '@/lib/documents/format'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { localeMeta } from '@/lib/i18n/config'

import { DocumentCover } from './DocumentCover'
import { DocumentMeta, documentDataAttributes, documentIds, DownloadLink } from './DocumentCard'

const ID_PREFIX = 'hero'

/**
 * Carte « Document joint » dans le bandeau d’un article (maquette, onglet Article) : carte
 * blanche sur le bleu. Vignette de la page 1 (ou couverture CSS) à gauche, type, titre, méta et
 * bouton « Télécharger » à droite. La vignette est aussi un lien vers le PDF, retiré du clavier
 * et des lecteurs d’écran : le bouton reste le seul contrôle. Avec plusieurs documents, un lien
 * mène à la liste complète sous l’article.
 */
export function HeroDocumentCard({
  doc,
  total,
  listId,
  locale,
  className,
}: {
  /** Premier document (après tri par langue). */
  doc: DocumentView
  /** Nombre total de documents de l’article. */
  total: number
  /** Ancre de la liste complète (`documents-joints`). */
  listId: string
  locale: Locale
  className?: string
}) {
  const t = getDictionary(locale)
  const ids = documentIds(doc, ID_PREFIX)
  const thumb = doc.thumbnail
  return (
    <aside
      aria-label={t.documents.heroLabel}
      className={cx(
        // `on-surface` : focus marine sur la carte blanche (jamais jaune sur blanc).
        'on-surface grid max-w-[520px] grid-cols-[136px_minmax(0,1fr)] items-center gap-5 rounded-lg bg-surface p-5 text-fg shadow-[0_24px_48px_-14px_rgb(6_20_70/0.5)]',
        'max-[520px]:grid-cols-[92px_minmax(0,1fr)] max-[520px]:gap-4 max-[520px]:p-4',
        className,
      )}
    >
      <a
        href={doc.url}
        tabIndex={-1}
        aria-hidden="true"
        {...documentDataAttributes(doc)}
        className={cx(
          'block self-center transition-transform duration-200 hover:-translate-y-[3px] motion-reduce:transition-none motion-reduce:hover:translate-y-0',
          thumb &&
            'overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgb(17_34_90/0.08),0_10px_22px_rgb(17_34_90/0.28)]',
        )}
      >
        {thumb ? (
          <Image
            src={thumb.src}
            width={thumb.width}
            height={thumb.height}
            alt=""
            loading="eager"
            sizes="(max-width: 520px) 92px, 136px"
            className="block h-auto w-full bg-white"
          />
        ) : (
          <DocumentCover documentType={doc.documentType} year={doc.year} className="w-full" />
        )}
      </a>
      <div className="min-w-0">
        <p className="text-xs leading-snug font-semibold tracking-[0.08em] text-brand-strong uppercase">
          {format(t.documents.heroType, { type: doc.typeLabel })}
        </p>
        <p
          id={ids.title}
          lang={doc.titleLang ?? undefined}
          dir={doc.titleLang ? localeMeta[doc.titleLang].dir : undefined}
          className="mt-1.5 font-heading text-xl leading-[1.22] font-semibold text-fg max-[520px]:text-lg"
        >
          {doc.title}
        </p>
        <DocumentMeta
          doc={doc}
          id={ids.meta}
          withFormat={false}
          className="mt-2 text-label font-normal text-fg-muted"
        />
        <DownloadLink doc={doc} idPrefix={ID_PREFIX} locale={locale} className="mt-3.5 w-full" />
        {total > 1 ? (
          <a
            href={`#${listId}`}
            className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-strong underline-offset-4 hover:underline"
          >
            {plural(t.documents.seeAll, total, locale)}
            <span aria-hidden="true">↓</span>
          </a>
        ) : null}
      </div>
    </aside>
  )
}
