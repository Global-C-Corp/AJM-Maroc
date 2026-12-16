import Image from 'next/image'
import Link from 'next/link'

import { buttonClasses } from '@/components/ui/Button'
import { Glyph } from '@/components/ui/Glyph'
import { cx } from '@/lib/cx'
import type { DocumentView } from '@/lib/documents/data'
import { getDictionary, type Locale } from '@/lib/i18n'
import { localeMeta } from '@/lib/i18n/config'

import { DocumentCover } from './DocumentCover'

/** Séparateur « · » décoratif entre les éléments de la méta (texte alternatif vide). */
export const metaSeparators =
  "[&>*+*]:before:mx-2 [&>*+*]:before:text-fg-muted [&>*+*]:before:content-['·'_/_'']"

/** « Lié à : » (espace insécable avant le deux-points en français). */
function labelWithColon(label: string, locale: Locale): string {
  return locale === 'fr' ? `${label} : ` : `${label}: `
}

/** Identifiants du titre et de la méta d’un document (décrivent le bouton « Télécharger »). */
export function documentIds(doc: DocumentView, idPrefix: string) {
  return { title: `${idPrefix}-${doc.key}-t`, meta: `${idPrefix}-${doc.key}-m` }
}

/** Attributs GTM : la mesure améliorée GA4 détecte déjà les liens en `.pdf`. */
export function documentDataAttributes(doc: DocumentView) {
  return {
    'data-doc-type': doc.documentType,
    'data-doc-project': doc.projectSlug ?? undefined,
    'data-doc-lang': doc.language,
  }
}

/**
 * Bouton « Télécharger » : lien direct vers `/documents/…pdf`, ouvert dans l’onglet courant
 * (ni `target="_blank"`, ni `download`). Nom accessible « Télécharger », description = titre
 * + méta du document.
 */
export function DownloadLink({
  doc,
  idPrefix,
  locale,
  className,
}: {
  doc: DocumentView
  idPrefix: string
  locale: Locale
  className?: string
}) {
  const ids = documentIds(doc, idPrefix)
  return (
    <a
      href={doc.url}
      type="application/pdf"
      hrefLang={doc.hreflang}
      aria-describedby={`${ids.title} ${ids.meta}`}
      {...documentDataAttributes(doc)}
      className={buttonClasses('primary', cx('min-h-11 whitespace-nowrap no-underline', className))}
    >
      <Glyph name="download" size={20} />
      {getDictionary(locale).documents.download}
    </a>
  )
}

/** Méta : `PDF · 3,2 Mo · Français · Juin 2018` (éléments absents omis). */
export function DocumentMeta({
  doc,
  id,
  withFormat,
  className,
}: {
  doc: DocumentView
  id: string
  /** Mention « PDF » en tête (liste) ; la carte du bandeau la porte déjà dans son type. */
  withFormat: boolean
  className?: string
}) {
  return (
    <p id={id} className={cx('flex flex-wrap gap-y-1', metaSeparators, className)}>
      {withFormat ? <span className="font-semibold text-brand-strong">PDF</span> : null}
      {doc.sizeLabel ? <span>{doc.sizeLabel}</span> : null}
      <span>{doc.languageLabel}</span>
      {doc.dateLabel ? (
        <span>
          <time dateTime={doc.dateISO ?? undefined}>{doc.dateLabel}</time>
        </span>
      ) : null}
    </p>
  )
}

/**
 * Carte d’un document (`li`) : couverture | texte | bouton sur ordinateur ; couverture | texte,
 * bouton pleine largeur dessous sur mobile.
 */
export function DocumentCard({
  doc,
  variant,
  headingLevel,
  idPrefix,
  locale,
}: {
  doc: DocumentView
  variant: 'full' | 'compact'
  headingLevel: 3 | 4
  idPrefix: string
  locale: Locale
}) {
  const t = getDictionary(locale)
  const ids = documentIds(doc, idPrefix)
  const Heading = headingLevel === 3 ? 'h3' : 'h4'
  const full = variant === 'full'
  return (
    <li
      className={cx(
        'grid items-center gap-x-7 gap-y-4 rounded-lg border border-border bg-surface',
        full
          ? 'grid-cols-[88px_minmax(0,1fr)_auto] px-[26px] py-[22px] max-[720px]:grid-cols-[64px_minmax(0,1fr)]'
          : 'grid-cols-[64px_minmax(0,1fr)_auto] px-5 py-[18px] max-[720px]:grid-cols-[56px_minmax(0,1fr)]',
        'max-[720px]:gap-x-4 max-[720px]:gap-y-3.5 max-[720px]:p-[18px]',
      )}
    >
      {doc.thumbnail ? (
        <Image
          src={doc.thumbnail.src}
          width={doc.thumbnail.width}
          height={doc.thumbnail.height}
          alt=""
          sizes={full ? '(max-width: 720px) 64px, 88px' : '(max-width: 720px) 56px, 64px'}
          className={cx(
            'block h-auto self-start rounded-[3px] bg-white shadow-[0_0_0_1px_rgb(17_34_90/0.08),0_6px_12px_rgb(17_34_90/0.16)]',
            full ? 'w-[88px] max-[720px]:w-16' : 'w-16 max-[720px]:w-14',
          )}
        />
      ) : (
        <DocumentCover
          documentType={doc.documentType}
          year={doc.year}
          className={cx('self-start', full ? 'w-[88px] max-[720px]:w-16' : 'w-16 max-[720px]:w-14')}
        />
      )}
      <div className="min-w-0">
        <p className="text-[0.8125rem] leading-snug font-semibold tracking-[0.06em] text-brand-strong uppercase">
          {doc.typeLabel}
        </p>
        <Heading
          id={ids.title}
          lang={doc.titleLang ?? undefined}
          dir={doc.titleLang ? localeMeta[doc.titleLang].dir : undefined}
          className={cx(
            'mt-1 font-semibold',
            full
              ? 'text-[clamp(1.3125rem,1.1rem+0.6vw,1.5625rem)] leading-[1.2]'
              : 'text-[1.3125rem] leading-[1.2]',
          )}
        >
          {doc.title}
        </Heading>
        {doc.description ? (
          <p
            lang={doc.descriptionLang ?? undefined}
            dir={doc.descriptionLang ? localeMeta[doc.descriptionLang].dir : undefined}
            className="mt-1.5 max-w-[60ch] text-base leading-normal text-fg-muted"
          >
            {doc.description}
          </p>
        ) : null}
        <DocumentMeta doc={doc} id={ids.meta} withFormat className="mt-2.5 text-label" />
        {doc.related ? (
          <p className="mt-2 text-label font-normal text-fg-muted">
            {labelWithColon(t.documents.relatedTo, locale)}
            <Link
              href={doc.related.href}
              className="font-semibold text-brand-strong underline underline-offset-[3px]"
            >
              {doc.related.label}
            </Link>
          </p>
        ) : null}
      </div>
      <DownloadLink
        doc={doc}
        idPrefix={idPrefix}
        locale={locale}
        className="max-[720px]:col-span-full max-[720px]:w-full"
      />
    </li>
  )
}
