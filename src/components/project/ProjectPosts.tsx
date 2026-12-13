import Link from 'next/link'

import { NewsCard } from '@/components/news/NewsCard'
import { AJMIcon, isIconName } from '@/components/ui/Icon'
import type { PostCard } from '@/lib/data/queries'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import type { Project } from '@/payload-types'

export type NearbyProject = Pick<Project, 'id' | 'name' | 'icon'> & { href: string }

function Nearby({ projects, locale }: { projects: NearbyProject[]; locale: Locale }) {
  const t = getDictionary(locale)
  return (
    <nav
      aria-label={t.projectPage.nearby}
      className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2.5 text-body-s"
    >
      <span className="text-fg-muted">{t.projectPage.nearby}</span>
      {projects.map((project) => (
        <Link
          key={project.id}
          href={project.href}
          className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-surface px-3.5 font-semibold transition-colors hover:border-brand"
        >
          {isIconName(project.icon) ? <AJMIcon name={project.icon} size={20} /> : null}
          {project.name}
        </Link>
      ))}
    </nav>
  )
}

/**
 * Bloc 7 : tous les articles publics du projet dans la langue (du plus récent au plus ancien),
 * puis les projets voisins. Sans article ni voisin, rien n’est rendu.
 */
export function ProjectPosts({
  posts,
  total,
  nearby,
  locale,
}: {
  posts: PostCard[]
  total: number
  nearby: NearbyProject[]
  locale: Locale
}) {
  if (!posts.length && !nearby.length) return null
  const t = getDictionary(locale)
  const p = t.projectPage
  if (!posts.length) {
    return (
      <div className="bg-bg-subtle">
        <div className="page-container py-[clamp(28px,3vw,40px)]">
          <Nearby projects={nearby} locale={locale} />
        </div>
      </div>
    )
  }
  return (
    <section aria-labelledby="posts-title" className="bg-bg-subtle py-[clamp(52px,6vw,88px)]">
      <div className="page-container">
        <h2 id="posts-title" className="text-[clamp(1.75rem,1.3rem+1.4vw,2.375rem)] leading-[1.1]">
          {p.postsTitle}
        </h2>
        <p className="mt-2.5 max-w-[62ch] text-fg-muted">
          {total === 1 ? p.postsLeadOne : format(p.postsLead, { n: total })}
        </p>
        <ul className="mt-7 grid gap-6 min-[561px]:grid-cols-2 min-[1001px]:grid-cols-3">
          {posts.map((post) => (
            <li key={post.id} className="flex">
              <NewsCard post={post} locale={locale} layout="stack" />
            </li>
          ))}
        </ul>
        {nearby.length ? <Nearby projects={nearby} locale={locale} /> : null}
      </div>
    </section>
  )
}
