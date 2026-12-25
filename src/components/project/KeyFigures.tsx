import { getDictionary, type Locale } from '@/lib/i18n'
import { isExternalUrl, safeHref } from '@/lib/projects/view'
import type { Project } from '@/payload-types'

/**
 * Chiffres clés (bloc 6) : chiffre, libellé et « source : {nom} » cliquable. Un chiffre sans
 * source est refusé à l’enregistrement (admin) ; sans chiffre, la section n’est pas rendue.
 */
export function KeyFigures({ project, locale }: { project: Project; locale: Locale }) {
  const figures = project.keyFigures ?? []
  if (!figures.length) return null
  const t = getDictionary(locale)
  const p = t.projectPage
  return (
    <section aria-labelledby="figures-title" className="py-[clamp(52px,6vw,88px)]">
      <div className="page-container">
        <h2
          id="figures-title"
          className="text-[clamp(1.75rem,1.3rem+1.4vw,2.375rem)] leading-[1.1]"
        >
          {p.figuresTitle}
        </h2>
        <p className="mt-2.5 max-w-[62ch] text-fg-muted">{p.figuresLead}</p>
        <ul className="mt-8 grid gap-6 min-[421px]:grid-cols-2 min-[901px]:grid-cols-4">
          {figures.map((figure, index) => {
            const href = safeHref(figure.sourceUrl)
            const external = isExternalUrl(href)
            return (
              <li
                key={figure.id ?? index}
                className="grid content-start gap-1.5 border-t-4 border-accent pt-4"
              >
                <b className="font-heading text-[clamp(2.75rem,1.9rem+2.6vw,3.75rem)] leading-none font-semibold text-brand-strong">
                  {figure.value}
                </b>
                <span className="font-semibold">{figure.label}</span>
                <small className="text-label font-normal text-fg-muted">
                  {p.sourcePrefix}{' '}
                  {href ? (
                    <a
                      href={href}
                      className="underline underline-offset-[3px]"
                      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {figure.sourceName}
                      {external ? (
                        <span className="visually-hidden"> {t.common.externalLink}</span>
                      ) : null}
                    </a>
                  ) : (
                    figure.sourceName
                  )}
                </small>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
