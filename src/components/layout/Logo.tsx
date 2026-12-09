import { MediaImage } from '@/components/ui/MediaImage'
import type { Media } from '@/payload-types'

/**
 * Logo AJM. Tant que le logo définitif n’est pas fourni dans les Réglages du site
 * (TODO(AJM)), un logotype typographique est affiché — aucun logo n’est inventé.
 * Le logo n’est jamais retourné en RTL.
 */
export function Logo({
  logo,
  organizationName,
}: {
  logo?: Media | number | null
  organizationName: string
}) {
  if (logo && typeof logo === 'object') {
    return (
      <span className="flex items-center gap-3">
        <MediaImage media={logo} sizes="160px" className="h-10 w-auto" alt="" />
        <span className="visually-hidden">{organizationName} — AJM</span>
      </span>
    )
  }
  return (
    <span className="flex items-center gap-3" lang="fr" dir="ltr">
      <span
        aria-hidden="true"
        className="inline-flex h-10 items-center rounded-md bg-brand px-2.5 font-heading text-[1.375rem] font-bold tracking-wide text-on-brand"
      >
        AJM
      </span>
      <span className="hidden max-w-[11rem] font-heading text-body-s leading-tight font-semibold text-deep sm:block">
        {organizationName}
      </span>
      <span className="visually-hidden sm:hidden">{organizationName} — AJM</span>
    </span>
  )
}
