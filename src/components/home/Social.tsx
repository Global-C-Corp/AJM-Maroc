import { AJMIcon, type IconName } from '@/components/ui/Icon'
import { getDictionary, type Locale } from '@/lib/i18n'
import { homeSections } from '@/lib/i18n/routes'
import { networkName } from '@/lib/social'
import type { SiteSetting } from '@/payload-types'

const networkIcons: Partial<Record<string, IconName>> = {
  facebook: 'facebook-1',
  youtube: 'youtube',
}

/**
 * « Suivre AJM » (bandeau jaune) — affiché uniquement si des profils officiels sont renseignés
 * dans les Réglages du site (TODO(AJM) : réseaux sociaux non fournis, aucun lien inventé).
 */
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
      className="bg-accent py-[clamp(36px,4vw,56px)] text-on-accent"
    >
      <div className="page-container flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
        <div>
          <h2 id="social-title" className="text-section-s">
            {t.social.heading}
          </h2>
          <p className="mt-1.5 text-base">{t.social.intro}</p>
        </div>
        <ul className="flex flex-wrap gap-2.5">
          {profiles.map((profile) => {
            const icon = networkIcons[profile.network]
            return (
              <li key={profile.id ?? profile.url}>
                <a
                  href={profile.url}
                  target="_blank"
                  rel="noopener noreferrer me"
                  className="inline-flex min-h-12 items-center gap-2.5 rounded-md bg-white px-[18px] font-semibold text-deep transition-colors hover:bg-bg-subtle"
                >
                  {icon ? <AJMIcon name={icon} size={24} /> : null}
                  {networkName(profile.network)}
                  {profile.handle ? (
                    <span className="font-normal text-fg-muted" dir="ltr">
                      {profile.handle}
                    </span>
                  ) : null}
                  <span className="visually-hidden">{t.common.externalLink}</span>
                </a>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
