import { Glyph } from '@/components/ui/Glyph'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { homeSections } from '@/lib/i18n/routes'
import { networkName } from '@/lib/social'
import type { SiteSetting } from '@/payload-types'

/** Réseaux sociaux — affichés uniquement si des profils officiels sont renseignés (TODO(AJM)). */
export function Social({
  profiles,
  locale,
}: {
  profiles: SiteSetting['socialProfiles']
  locale: Locale
}) {
  if (!profiles?.length) return null
  const t = getDictionary(locale)
  return (
    <section
      id={homeSections.social}
      aria-labelledby="social-title"
      className="bg-bg-subtle section-pad"
    >
      <div className="page-container">
        <h2 id="social-title" className="text-h2 text-deep">
          {t.social.heading}
        </h2>
        <ul className="mt-8 flex flex-wrap gap-3">
          {profiles.map((profile) => (
            <li key={profile.id ?? profile.url}>
              <a
                href={profile.url}
                target="_blank"
                rel="noopener noreferrer me"
                className="inline-flex min-h-12 items-center gap-2 rounded-md border border-brand bg-surface px-5 text-button text-brand hover:bg-blue-ribbon-100"
              >
                {format(t.social.follow, { network: networkName(profile.network) })}
                {profile.handle ? (
                  <span className="font-normal text-fg-muted" dir="ltr">
                    {profile.handle}
                  </span>
                ) : null}
                <Glyph name="external" size={16} />
                <span className="visually-hidden">{t.common.externalLink}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
