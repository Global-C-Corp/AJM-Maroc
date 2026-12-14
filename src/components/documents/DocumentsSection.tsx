import { AJMIcon } from '@/components/ui/Icon'
import type { DocumentView } from '@/lib/documents/data'
import { getDictionary, type Locale } from '@/lib/i18n'

import { DocumentList } from './DocumentList'

/** Ancre de la liste complète des documents sous un article. */
export const ARTICLE_DOCUMENTS_ID = 'documents-joints'

/**
 * « Documents du projet » (page projet, entre le corps et la chronologie) : bande bleu pâle,
 * variante `full`. Aucun document : la section n’est pas rendue.
 */
export function ProjectDocumentsSection({
  docs,
  locale,
}: {
  docs: DocumentView[]
  locale: Locale
}) {
  if (!docs.length) return null
  const t = getDictionary(locale).documents
  return (
    <section
      id="documents"
      aria-labelledby="documents-title"
      className="scroll-mt-6 bg-bg-subtle py-[clamp(52px,6vw,88px)]"
    >
      <div className="page-container">
        <h2
          id="documents-title"
          className="text-[clamp(1.75rem,1.3rem+1.4vw,2.375rem)] leading-[1.1]"
        >
          {t.projectTitle}
        </h2>
        <p className="mt-2.5 max-w-[62ch] text-fg-muted">{t.projectLead}</p>
        <DocumentList
          docs={docs}
          variant="full"
          idPrefix="project"
          locale={locale}
          className="mt-8"
        />
        <p className="mt-[18px] text-label font-normal text-fg-muted">{t.projectFoot}</p>
      </div>
    </section>
  )
}

/**
 * « Documents joints » sous le contenu d’un article : seulement avec 2 documents ou plus (un
 * seul document tient dans la carte du bandeau). Liste complète, variante `compact`.
 */
export function ArticleDocumentsSection({
  docs,
  locale,
}: {
  docs: DocumentView[]
  locale: Locale
}) {
  if (docs.length < 2) return null
  const t = getDictionary(locale).documents
  return (
    <section
      id={ARTICLE_DOCUMENTS_ID}
      aria-labelledby={`${ARTICLE_DOCUMENTS_ID}-title`}
      className="mt-[2.2em] scroll-mt-6 border-t border-border pt-7"
    >
      <h2
        id={`${ARTICLE_DOCUMENTS_ID}-title`}
        className="flex items-center gap-2.5 text-[clamp(1.5rem,1.3rem+0.6vw,1.75rem)] leading-[1.15]"
      >
        <AJMIcon name="text-file" size={26} />
        {t.attachedMany}
      </h2>
      <DocumentList
        docs={docs}
        variant="compact"
        idPrefix="article"
        locale={locale}
        className="mt-[18px]"
      />
    </section>
  )
}
