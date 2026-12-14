import { documentDataAttributes } from '@/components/documents/DocumentCard'
import { AJMIcon } from '@/components/ui/Icon'
import { cx } from '@/lib/cx'
import type { DocumentView } from '@/lib/documents/data'
import { formatDateRange, formatMilestoneDate, isoDate, partialIsoDate } from '@/lib/format'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { localeMeta } from '@/lib/i18n/config'
import {
  hasUpcomingMilestone,
  isExternalUrl,
  linkedPostPath,
  relationId,
  safeHref,
  sortedMilestones,
} from '@/lib/projects/view'
import type { Project } from '@/payload-types'

const cardLink =
  'mt-1 inline-flex min-h-11 items-center text-body-s font-semibold text-brand-strong no-underline hover:underline hover:underline-offset-4'

/**
 * Chronologie (bloc 5) : `ol` dans l’ordre des dates ; chaque étape mène à son article (public
 * dans la langue, sinon en français) ou à sa source. Série d’événements sans étape à venir :
 * case « Prochaine édition » en pointillés. Sans étape, la section n’est pas rendue.
 */
export function MilestonesTimeline({
  project,
  locale,
  now,
  documents = [],
  plain = false,
}: {
  project: Project
  locale: Locale
  now: Date
  /** Documents du projet : l’étape dont l’article est le `relatedPost` d’un document y mène. */
  documents?: DocumentView[]
  /** Fond blanc (la bande « Documents du projet », bleu pâle, précède la chronologie). */
  plain?: boolean
}) {
  const t = getDictionary(locale)
  const p = t.projectPage
  const milestones = sortedMilestones(project)
  if (!milestones.length) return null
  const series = project.schemaType === 'EventSeries'
  const nextSlot = series && !hasUpcomingMilestone(milestones, now)
  const next = project.facts?.nextDate
  const nextWhen = formatDateRange(next?.start, next?.end, locale)
  const columns = milestones.length + (nextSlot ? 1 : 0)
  const docLabel = (doc: DocumentView) =>
    doc.sizeLabel
      ? format(t.documents.timelineLink, { type: doc.typeLabel, size: doc.sizeLabel })
      : format(t.documents.timelineLinkNoSize, { type: doc.typeLabel })

  return (
    <section
      id="editions"
      aria-labelledby="editions-title"
      className={cx(
        'scroll-mt-6 bg-bg-subtle py-[clamp(52px,6vw,88px)]',
        // Le fond et l’anneau des pastilles suivent `--color-bg-subtle` : blancs ici.
        plain && '[--color-bg-subtle:var(--color-bg)]',
      )}
    >
      <div className="page-container">
        <h2
          id="editions-title"
          className="text-[clamp(1.75rem,1.3rem+1.4vw,2.375rem)] leading-[1.1]"
        >
          {series ? p.timelineSeriesTitle : p.timelineTitle}
        </h2>
        <p className="mt-2.5 max-w-[62ch] text-fg-muted">
          {series ? p.timelineSeriesLead : p.timelineLead}
        </p>
        <ol
          className="relative mt-8 grid gap-4 before:absolute before:inset-y-0 before:start-2 before:w-0.5 before:bg-brand/30 min-[981px]:[grid-template-columns:repeat(var(--cols),minmax(0,1fr))] min-[981px]:gap-5 min-[981px]:before:inset-x-0 min-[981px]:before:top-2 min-[981px]:before:bottom-auto min-[981px]:before:h-0.5 min-[981px]:before:w-auto"
          style={{ ['--cols' as string]: String(Math.min(columns, 4)) }}
        >
          {milestones.map((m, index) => {
            const when = formatMilestoneDate(m.date, m.endDate, m.datePrecision, locale)
            const post = linkedPostPath(m.post, locale)
            const source = post ? null : safeHref(m.sourceUrl)
            const external = isExternalUrl(source)
            const postId = relationId(m.post as number | { id: number } | null | undefined)
            const docs =
              postId === null ? [] : documents.filter((doc) => doc.relatedPostId === postId)
            return (
              <li
                key={m.id ?? index}
                className="relative ps-10 before:absolute before:start-0 before:top-[22px] before:size-[18px] before:rounded-full before:bg-brand before:shadow-[0_0_0_5px_var(--color-bg-subtle)] min-[981px]:ps-0 min-[981px]:pt-[34px] min-[981px]:before:top-0"
              >
                <article className="grid content-start gap-2 rounded-lg border border-border bg-surface p-5">
                  {when ? (
                    <time
                      dateTime={partialIsoDate(m.date, m.datePrecision)}
                      className="font-semibold text-brand-strong tabular-nums"
                    >
                      {when}
                    </time>
                  ) : null}
                  {m.place ? (
                    <span className="flex items-center gap-1.5 text-label font-normal text-fg-muted">
                      <AJMIcon name="location-pin-3" size={16} />
                      {m.place}
                    </span>
                  ) : null}
                  <h3 className="text-card">{m.title}</h3>
                  {m.summary ? <p className="text-body-s">{m.summary}</p> : null}
                  {post || source || docs.length ? (
                    <span className="flex flex-wrap gap-x-[18px]">
                      {post || source ? (
                        <a
                          href={(post ?? source)!}
                          className={cardLink}
                          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        >
                          {post ? p.readReport : p.seeSource}
                          {external ? (
                            <span className="visually-hidden"> {t.common.externalLink}</span>
                          ) : null}
                          &nbsp;
                          <span aria-hidden="true" className="directional-icon inline-block">
                            →
                          </span>
                        </a>
                      ) : null}
                      {docs.map((doc) => (
                        <a
                          key={doc.key}
                          href={doc.url}
                          type="application/pdf"
                          hrefLang={doc.hreflang}
                          {...documentDataAttributes(doc)}
                          className={cx(cardLink, 'gap-1.5')}
                        >
                          <AJMIcon name="text-file" size={18} />
                          <span
                            lang={doc.titleLang ?? undefined}
                            dir={doc.titleLang ? localeMeta[doc.titleLang].dir : undefined}
                            className="visually-hidden"
                          >
                            {doc.title},{' '}
                          </span>
                          {docLabel(doc)}
                        </a>
                      ))}
                    </span>
                  ) : null}
                </article>
              </li>
            )
          })}
          {nextSlot ? (
            <li className="relative ps-10 before:absolute before:start-0 before:top-[22px] before:box-border before:size-[18px] before:rounded-full before:border-2 before:border-dashed before:border-brand before:bg-bg-subtle min-[981px]:ps-0 min-[981px]:pt-[34px] min-[981px]:before:top-0">
              <article className="grid content-start gap-2 rounded-lg border-[1.5px] border-dashed border-brand p-5">
                <span className="font-semibold text-brand-strong tabular-nums">
                  {nextWhen ? <time dateTime={isoDate(next?.start)}>{nextWhen}</time> : p.nextTbd}
                </span>
                <span className="flex items-center gap-1.5 text-label font-normal text-fg-muted">
                  <AJMIcon name="location-pin-3" size={16} />
                  {next?.city || p.placeTbd}
                </span>
                <h3 className="text-card">{p.nextTitle}</h3>
                <p className="text-body-s">{p.nextSlotText}</p>
                <a href="#participer" className={cardLink}>
                  {p.notify}&nbsp;
                  <span aria-hidden="true" className="directional-icon inline-block">
                    →
                  </span>
                </a>
              </article>
            </li>
          ) : null}
        </ol>
      </div>
    </section>
  )
}
