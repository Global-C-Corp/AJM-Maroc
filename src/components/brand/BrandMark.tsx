import { cx } from '@/lib/cx'

/**
 * Pictogramme d’arc de la maquette (porte en arc outrepassé + point jaune), en attendant le logo
 * définitif. TODO(AJM): remplacé automatiquement par le logo saisi dans les Réglages du site.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 46"
      aria-hidden="true"
      focusable="false"
      className={cx('h-[38px] w-[30px] shrink-0 fill-none stroke-current stroke-[3]', className)}
    >
      <path d="M5 46V23A13 13 0 1 1 31 23V46" />
      <path d="M11 46V25A7 7 0 1 1 25 25V46" />
      <circle cx="18" cy="13" r="3" className="fill-accent stroke-none" />
    </svg>
  )
}
