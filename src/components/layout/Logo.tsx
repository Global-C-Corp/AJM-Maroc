import { BrandMark } from '@/components/brand/BrandMark'
import { MediaImage } from '@/components/ui/MediaImage'
import { cx } from '@/lib/cx'
import type { Media } from '@/payload-types'

/**
 * Logo AJM (fond de marque ou fond marine). Tant que le logo définitif n’est pas saisi dans les
 * Réglages du site (TODO(AJM)), le pictogramme d’arc des maquettes accompagne le sigle « AJM » —
 * aucun logo n’est inventé. Le logo n’est jamais retourné en RTL.
 */
export function Logo({
  logo,
  organizationName,
  showName = true,
  className,
}: {
  logo?: Media | number | null
  organizationName: string
  /** Nom complet sous le sigle (masqué sur petit écran). */
  showName?: boolean
  className?: string
}) {
  if (logo && typeof logo === 'object') {
    return (
      <span className={cx('flex items-center gap-3', className)}>
        <MediaImage media={logo} sizes="160px" className="h-11 w-auto" alt="" />
        <span className="visually-hidden">{organizationName} — AJM</span>
      </span>
    )
  }
  return (
    <span className={cx('flex items-center gap-3', className)} lang="fr" dir="ltr">
      <BrandMark />
      <span className="flex flex-col">
        <b className="font-heading text-[1.875rem] leading-none font-bold">AJM</b>
        {showName ? (
          <small className="mt-[3px] hidden text-[0.8125rem] leading-tight text-on-brand-muted md:block">
            {organizationName}
          </small>
        ) : null}
      </span>
      <span className={cx('visually-hidden', showName && 'md:hidden')}>{organizationName}</span>
    </span>
  )
}
