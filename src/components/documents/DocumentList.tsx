import { cx } from '@/lib/cx'
import { type DocumentView, GROUP_BY_YEAR_ABOVE, groupByYear } from '@/lib/documents/data'
import { getDictionary, type Locale } from '@/lib/i18n'

import { DocumentCard } from './DocumentCard'

/**
 * Liste de documents (`ul` sans puces). Au-delà de 6 documents : regroupement par année, un
 * titre par année (plus récente d’abord) et les titres des documents un niveau plus bas.
 * Aucun document : rien n’est rendu.
 */
export function DocumentList({
  docs,
  variant,
  headingLevel = 3,
  idPrefix,
  locale,
  className,
}: {
  docs: DocumentView[]
  variant: 'full' | 'compact'
  /** Niveau des titres de la liste (années si regroupées, sinon documents). */
  headingLevel?: 3
  /** Préfixe des identifiants (un même document peut figurer deux fois sur la page). */
  idPrefix: string
  locale: Locale
  className?: string
}) {
  if (!docs.length) return null
  const list = (items: DocumentView[], level: 3 | 4) => (
    <ul role="list" className="m-0 grid list-none gap-4 p-0">
      {items.map((doc) => (
        <DocumentCard
          key={doc.key}
          doc={doc}
          variant={variant}
          headingLevel={level}
          idPrefix={idPrefix}
          locale={locale}
        />
      ))}
    </ul>
  )

  if (docs.length <= GROUP_BY_YEAR_ABOVE) {
    return <div className={className}>{list(docs, headingLevel)}</div>
  }
  const t = getDictionary(locale)
  return (
    <div className={cx('grid gap-8', className)}>
      {groupByYear(docs).map((group) => (
        <div key={group.year ?? 'undated'}>
          <h3 className="mb-3.5 text-h3 text-brand-strong tabular-nums">
            {group.year ?? t.documents.undated}
          </h3>
          {list(group.docs, 4)}
        </div>
      ))}
    </div>
  )
}
