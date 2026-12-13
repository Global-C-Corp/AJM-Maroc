import { AJMButtonLink } from '@/components/ui/Button'
import { AJMIcon } from '@/components/ui/Icon'
import { formatDate, isoDate } from '@/lib/format'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { homePath } from '@/lib/i18n/routes'
import { contactHref } from '@/lib/projects/view'
import type { Project } from '@/payload-types'

/**
 * Bloc 10 : appel à l’action. Les deux boutons mènent au formulaire de contact de l’accueil,
 * pré-rempli (sujet et projet, D15) : aucune adresse e-mail n’est inventée.
 */
export function ProjectCta({
  project,
  locale,
}: {
  project: Pick<Project, 'name' | 'slug' | 'schemaType'>
  locale: Locale
}) {
  const p = getDictionary(locale).projectPage
  const series = project.schemaType === 'EventSeries'
  const home = homePath(locale)
  return (
    <section
      id="participer"
      aria-labelledby="cta-title"
      className="on-brand bg-brand py-[clamp(48px,5vw,72px)] text-on-brand"
    >
      <div className="page-container grid items-center gap-x-12 gap-y-6 min-[821px]:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <h2 id="cta-title" className="text-[clamp(1.75rem,1.2rem+1.6vw,2.5rem)] text-white">
            {series ? p.ctaSeriesTitle : p.ctaTitle}
          </h2>
          <p className="mt-2.5 max-w-[56ch] text-on-brand-muted">
            {format(series ? p.ctaSeriesLead : p.ctaLead, { name: project.name })}
          </p>
        </div>
        <div className="icons-on-brand flex flex-wrap gap-3">
          <AJMButtonLink variant="accent" href={contactHref(home, 'general', project.slug)}>
            <AJMIcon name="mail-send-envelope" size={22} />
            {p.ctaNotify}
          </AJMButtonLink>
          <AJMButtonLink variant="on-brand" href={contactHref(home, 'partnership', project.slug)}>
            <AJMIcon name="user-collaborate-group" size={22} />
            {p.ctaPartner}
          </AJMButtonLink>
        </div>
      </div>
    </section>
  )
}

/** Ligne de fin : date de mise à jour et responsable éditorial (s’il est renseigné). */
export function UpdatedLine({
  updatedAt,
  responsible,
  locale,
}: {
  updatedAt: string
  responsible: string | null
  locale: Locale
}) {
  const p = getDictionary(locale).projectPage
  const date = formatDate(updatedAt, locale)
  if (!date && !responsible) return null
  return (
    <p className="page-container border-b border-border py-[18px] text-label font-normal text-fg-muted">
      {date ? (
        <>
          {p.updated.split('{date}')[0]}
          <time dateTime={isoDate(updatedAt)}>{date}</time>
          {p.updated.split('{date}')[1]}
        </>
      ) : null}
      {date && responsible ? ' · ' : null}
      {responsible ? format(p.responsible, { name: responsible }) : null}
    </p>
  )
}
