import { institutionalText, pickLocalized } from '@/content/institutional'
import { absoluteUrl } from '@/lib/data/media'
import { getIndexablePosts, getProjects, getSiteSettings } from '@/lib/data/queries'
import { formatDate } from '@/lib/format'
import { getDictionary, isLocale, localeMeta } from '@/lib/i18n'
import { publicLocales } from '@/lib/i18n/public'
import { homeAnchor, homePath, newsPath, postPath } from '@/lib/i18n/routes'

/**
 * /llms.txt (FR) et /{en,ar,he}/llms.txt — générés depuis les contenus publiés (jamais maintenus à la main).
 * Chaque fichier ne référence que les contenus disponibles dans sa locale. Aucune donnée interne.
 */
export const dynamic = 'force-dynamic'

const MAX_POSTS = 100

function line(text: string | null | undefined) {
  return (text ?? '').replace(/\s+/g, ' ').trim()
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) return new Response('Not found', { status: 404 })
  const t = getDictionary(locale)
  const [settings, projects, posts] = await Promise.all([
    getSiteSettings(locale),
    getProjects(locale),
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
  out.push(`## ${t.projects.heading}`)
  for (const project of projects)
    out.push(`- **${line(project.name)}** : ${line(project.description)}`)
  out.push('')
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
