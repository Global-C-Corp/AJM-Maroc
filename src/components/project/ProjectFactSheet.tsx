import type { ReactNode } from 'react'

import { AJMIcon } from '@/components/ui/Icon'
import { plural } from '@/lib/documents/format'
import { formatDateRange, formatMonth, formatYear, isoDate, listSeparator } from '@/lib/format'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import {
  isExternalUrl,
  projectCities,
  projectFamilyLabel,
  safeHref,
  sortedMilestones,
} from '@/lib/projects/view'
import type { Project } from '@/payload-types'

export const factBox = 'rounded-lg bg-bg-subtle p-[22px]'
const linkClass = 'font-semibold text-brand-strong underline underline-offset-[3px]'

/**
 * « En bref » (bloc 3) : faits structurés du projet. Une information absente n’affiche aucune
 * ligne ; sans aucune information, l’encadré n’est pas rendu. Rendu deux fois (colonne latérale
 * sur grand écran, flux après la définition sur mobile) : `idSuffix` garde les id uniques.
 */
export function ProjectFactSheet({
  project,
  locale,
  idSuffix,
  documentCount = 0,
}: {
  project: Project
  locale: Locale
  idSuffix: string
  /** Documents PDF publiés sur la page (ligne « Documents » si > 0). */
  documentCount?: number
}) {
  const t = getDictionary(locale)
  const p = t.projectPage
  const facts = project.facts
  const course = project.schemaType === 'Course' ? project.courseDetails : null
  const family = projectFamilyLabel(project, locale)
  const cities = projectCities(project)
  const milestones = sortedMilestones(project)
  const since = formatMonth(facts?.since, locale)
  const first = formatYear(milestones[0]?.date, locale)
  const last = formatYear(milestones.at(-1)?.date, locale)
  const publications = project.hasPublications ? (project.publications ?? []).length : 0
  const enrollment = safeHref(course?.enrollmentUrl)

  const rows: Array<{ label: string; value: ReactNode } | null> = [
    family ? { label: p.typeLabel, value: family } : null,
    since
      ? {
          label: p.sinceLabel,
          value: <time dateTime={isoDate(facts?.since)?.slice(0, 7)}>{since}</time>,
        }
      : null,
    cities.length ? { label: p.placesLabel, value: cities.join(listSeparator(locale)) } : null,
    facts?.frequency ? { label: p.formatLabel, value: facts.frequency } : null,
    facts?.audience ? { label: p.audienceLabel, value: facts.audience } : null,
    facts?.programme ? { label: p.programmeLabel, value: facts.programme } : null,
    course?.level ? { label: p.levelLabel, value: course.level } : null,
    course?.schedule ? { label: p.scheduleLabel, value: course.schedule } : null,
    course?.place ? { label: p.placeLabel, value: course.place } : null,
    course?.mode ? { label: p.modeLabel, value: p.modes[course.mode] } : null,
    enrollment
      ? {
          label: p.enrollmentLabel,
          value: (
            <a
              href={enrollment}
              className={linkClass}
              {...(isExternalUrl(enrollment)
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
            >
              {p.enrollmentLink}
              {isExternalUrl(enrollment) ? (
                <span className="visually-hidden"> {t.common.externalLink}</span>
              ) : null}
            </a>
          ),
        }
      : null,
    project.schemaType === 'EventSeries' && milestones.length && first && last
      ? {
          label: p.editionsLabel,
          value: (
            <a href="#editions" className={linkClass}>
              {first === last
                ? `${milestones.length}, ${first}`
                : format(p.editionsRange, { n: milestones.length, from: first, to: last })}
            </a>
          ),
        }
      : null,
    publications ? { label: p.publicationsLabel, value: publications } : null,
    documentCount > 0
      ? {
          label: t.documents.factLabel,
          value: (
            <a href="#documents" className={linkClass}>
              {plural(t.documents.factValue, documentCount, locale)}
            </a>
          ),
        }
      : null,
  ]
  const visible = rows.filter((row) => row !== null)
  if (!visible.length) return null
  const titleId = `project-brief-${idSuffix}`
  return (
    <section aria-labelledby={titleId} className={factBox}>
      <h2 id={titleId} className="mb-3.5 text-card">
        {t.article.inBrief}
      </h2>
      <dl className="grid gap-3 text-body-s">
        {visible.map((row) => (
          <div key={row.label}>
            <dt className="text-[0.8125rem] font-semibold text-fg-muted">{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/**
 * « Prochaine édition » : date annoncée (`facts.nextDate`) ou « À annoncer ». Toujours affichée
 * pour une série d’événements ; pour les autres projets, seulement si une date est annoncée.
 */
export function NextEditionBox({
  project,
  locale,
  idSuffix,
}: {
  project: Project
  locale: Locale
  /** Rendu deux fois (colonne latérale, flux mobile) : garde les id uniques. */
  idSuffix: string
}) {
  const t = getDictionary(locale)
  const p = t.projectPage
  const next = project.facts?.nextDate
  const when = formatDateRange(next?.start, next?.end, locale)
  if (!when && project.schemaType !== 'EventSeries') return null
  const announcement = safeHref(next?.announcementUrl)
  return (
    <section
      aria-labelledby={`next-edition-title-${idSuffix}`}
      className="rounded-lg border-[1.5px] border-dashed border-brand bg-surface p-[22px]"
    >
      <h2 id={`next-edition-title-${idSuffix}`} className="mb-3.5 text-card">
        {p.nextTitle}
      </h2>
      <p className="font-heading text-[1.625rem] leading-[1.1] font-bold">
        {when ? <time dateTime={isoDate(next?.start)}>{when}</time> : p.nextTbd}
      </p>
      {next?.city ? <p className="mt-1.5 text-body-s">{next.city}</p> : null}
      <p className="mt-2 text-body-s text-fg-muted">{p.nextNote}</p>
      {announcement ? (
        <p className="mt-2 text-body-s">
          <a
            href={announcement}
            className={linkClass}
            {...(isExternalUrl(announcement)
              ? { target: '_blank', rel: 'noopener noreferrer' }
              : {})}
          >
            {p.nextAnnouncement}
            {isExternalUrl(announcement) ? (
              <span className="visually-hidden"> {t.common.externalLink}</span>
            ) : null}
          </a>
        </p>
      ) : null}
      <a
        href="#participer"
        className="icons-on-brand mt-3.5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-brand px-[18px] text-button text-white transition-colors hover:bg-brand-strong"
      >
        <AJMIcon name="mail-send-envelope" size={20} />
        {p.notify}
      </a>
    </section>
  )
}
