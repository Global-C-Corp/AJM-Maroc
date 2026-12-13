import { institutionalText, pickLocalized } from '@/content/institutional'
import { absoluteUrl } from '@/lib/data/media'
import {
  getIndexablePosts,
  getIndexableProjects,
  getProjects,
  getSiteSettings,
} from '@/lib/data/queries'
import { formatDate } from '@/lib/format'
import { format, getDictionary, isLocale, localeMeta } from '@/lib/i18n'
import { isPublicLocale, publicLocales } from '@/lib/i18n/public'
import { homeAnchor, homePath, newsPath, postPath, projectPath } from '@/lib/i18n/routes'
import { PROJECT_PAGES_LIVE } from '@/lib/projects/pages'

/**
 * /llms.txt (FR) et /{en,ar,he}/llms.txt — générés depuis les contenus publiés (jamais maintenus à la main).
 * Chaque fichier ne référence que les contenus publiés et relus dans sa langue (D4), et n’existe
 * que pour une langue publique (D5). Aucune donnée interne.
 *
 * Projets : avec les pages projet (`PROJECT_PAGES_LIVE`), seulement les projets indexables dans la
 * langue (une ligne tirée de la définition + URL) ; avant, le texte institutionnel des cartes.
 */
export const dynamic = 'force-dynamic'

const MAX_POSTS = 100

function line(text: string | null | undefined) {
  return (text ?? '').replace(/\s+/g, ' ').trim()
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale) || !isPublicLocale(locale))
    return new Response('Not found', { status: 404 })
  const t = getDictionary(locale)
  const [settings, projects, indexableProjects, posts] = await Promise.all([
    getSiteSettings(locale),
    PROJECT_PAGES_LIVE ? Promise.resolve([]) : getProjects(locale),
    PROJECT_PAGES_LIVE ? getIndexableProjects(locale) : Promise.resolve([]),
    getIndexablePosts(locale, MAX_POSTS),
  ])
  const presentation = pickLocalized(institutionalText, locale)

  const out: string[] = []
  const orgName = settings.organizationName.includes('AJM')
    ? settings.organizationName
    : `${settings.organizationName} — AJM`
  out.push(`# Association ${orgName}`)
  out.push('')
  out.push(`> ${line(presentation.text)}`)
  if (presentation.lang !== locale) out.push(`> (${t.common.sourceLanguageNotice})`)
  out.push('')
  out.push(`## ${t.nav.association}`)
  out.push(`- [${t.nav.home}](${absoluteUrl(homePath(locale))})`)
  out.push(`- [${t.nav.contact}](${absoluteUrl(homeAnchor(locale, 'contact'))})`)
  out.push('')
  if (PROJECT_PAGES_LIVE) {
    if (indexableProjects.length) {
      out.push(`## ${format(t.projects.heading, { n: indexableProjects.length })}`)
      for (const project of indexableProjects) {
        const definition = line(project.definition)
        out.push(
          `- [${line(project.name)}](${absoluteUrl(projectPath(locale, project.slug))})${definition ? ` : ${definition}` : ''}`,
        )
      }
      out.push('')
    }
  } else {
    out.push(`## ${format(t.projects.heading, { n: projects.length })}`)
    for (const project of projects)
      out.push(`- **${line(project.name)}** : ${line(project.description)}`)
    out.push('')
  }
  out.push(`## ${t.news.title}`)
  out.push(`- [${t.news.title}](${absoluteUrl(newsPath(locale))})`)
  for (const post of posts) {
    const date = formatDate(post.eventStart ?? post.publishedAt, locale)
    const meta = [post.project?.name, date, post.location].filter(Boolean).join(' · ')
    const summary = line(post.excerpt)
    out.push(
      `- [${line(post.title)}](${absoluteUrl(postPath(locale, post.slug))})${meta ? ` — ${meta}` : ''}${summary ? ` : ${summary}` : ''}`,
    )
  }
  out.push('')
  out.push('## Languages')
  for (const code of publicLocales()) {
    out.push(
      `- [${localeMeta[code].nativeName}](${absoluteUrl(homePath(code))}) — ${absoluteUrl(code === 'fr' ? '/llms.txt' : `/${code}/llms.txt`)}`,
    )
  }
  out.push('')
  out.push(`Sitemap: ${absoluteUrl('/sitemap.xml')}`)
  out.push('')

  return new Response(out.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': 'noindex',
    },
  })
}
