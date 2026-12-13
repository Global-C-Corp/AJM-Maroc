import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Association } from '@/components/home/Association'
import { Contact } from '@/components/home/Contact'
import { Hero } from '@/components/home/Hero'
import { LatestPosts } from '@/components/home/LatestPosts'
import { Partners } from '@/components/home/Partners'
import { PressMediaStrip } from '@/components/home/PressMediaStrip'
import { ProjectRail } from '@/components/home/ProjectRail'
import { Social } from '@/components/home/Social'
import { SiteShell } from '@/components/layout/SiteShell'
import { JsonLd } from '@/components/seo/JsonLd'
import { heroTitle, institutionalText, pickLocalized } from '@/content/institutional'
import { absoluteUrl } from '@/lib/data/media'
import {
  getLatestPosts,
  getNewsStats,
  getPartners,
  getPressMedia,
  getProjectIndexRefs,
  getProjects,
  getSiteSettings,
} from '@/lib/data/queries'
import { isLocale, type Locale } from '@/lib/i18n'
import { publicLocales } from '@/lib/i18n/public'
import { homePath, projectPath } from '@/lib/i18n/routes'
import { PROJECT_PAGES_LIVE } from '@/lib/projects/pages'
import { projectLocaleState } from '@/lib/projects/view'
import { graph, organization, website } from '@/lib/seo/jsonld'
import { buildMetadata, ogImageFrom } from '@/lib/seo/metadata'

type Params = Promise<{ locale: string }>

/**
 * La landing existe dans chaque langue publique (D5) : interface traduite, texte institutionnel en
 * repli FR.
 */
const homeAlternates = () =>
  Object.fromEntries(publicLocales().map((l) => [l, homePath(l)])) as Partial<
    Record<Locale, string>
  >

/** Description par défaut : première phrase du texte institutionnel (aucun texte inventé). */
function defaultDescription(locale: Locale): string {
  const { text } = pickLocalized(institutionalText, locale)
  const first = text.split(/(?<=\.)\s/)[0] ?? text
  return first.length > 300 ? `${first.slice(0, 297)}…` : first
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const settings = await getSiteSettings(locale)
  const title =
    settings.homeMetaTitle || `${pickLocalized(heroTitle, locale).text} — ${settings.siteName}`
  return buildMetadata({
    locale,
    title,
    description: settings.homeMetaDescription || defaultDescription(locale),
    paths: homeAlternates(),
    image: ogImageFrom(settings.homeOgImage, settings.defaultOgImage),
    siteName: settings.organizationName,
  })
}

export default async function HomePage({ params }: { params: Params }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const [settings, projects, press, posts, partners, stats, refs] = await Promise.all([
    getSiteSettings(locale),
    getProjects(locale),
    getPressMedia(locale),
    getLatestPosts(locale, 3),
    getPartners(locale),
    getNewsStats(locale),
    PROJECT_PAGES_LIVE ? getProjectIndexRefs() : Promise.resolve([]),
  ])
  // Cartes projet → page du projet quand elle est servie dans la langue (D-06, §5.3).
  const shown = publicLocales()
  const pageHrefs: Record<number, string> = {}
  for (const ref of refs) {
    if (projectLocaleState(ref, shown).available.includes(locale)) {
      pageHrefs[ref.id] = projectPath(locale, ref.slug)
    }
  }
  const projectNames = Object.fromEntries(projects.map((p) => [p.slug, p.name]))

  return (
    <SiteShell locale={locale} alternates={homeAlternates()}>
      <JsonLd
        data={graph(
          organization(settings),
          website({ name: settings.siteName, url: absoluteUrl('/'), locales: publicLocales() }),
        )}
      />
      <Hero locale={locale} />
      <Association locale={locale} />
      <ProjectRail projects={projects} stats={stats} locale={locale} pageHrefs={pageHrefs} />
      <PressMediaStrip items={press} locale={locale} />
      <LatestPosts posts={posts} total={stats.total} locale={locale} />
      <Partners partners={partners} locale={locale} />
      <Social profiles={settings.socialProfiles} locale={locale} />
      <Contact settings={settings} locale={locale} projectNames={projectNames} />
    </SiteShell>
  )
}
