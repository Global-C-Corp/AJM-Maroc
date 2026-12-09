import { ICONS, type IconName } from './icons.generated'

export type { IconName }

type IconProps = {
  name: IconName
  size?: number
  className?: string
  /** Libellé accessible. Sans libellé, l’icône est décorative (aria-hidden). */
  label?: string
}

/** Icône Streamline Flex Color (Iconify, CC BY 4.0), rendue en SVG inline sans JS client. */
export function AJMIcon({ name, size = 24, className, label }: IconProps) {
  const icon = ICONS[name]
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${icon.width} ${icon.height}`}
      width={size}
      height={size}
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  )
}

export function isIconName(value: unknown): value is IconName {
  return typeof value === 'string' && value in ICONS
}
