import { zelligeAt } from '@/components/brand/ZelligeDefs'
import { cx } from '@/lib/cx'
import { documentTypes, type DocumentType } from '@/lib/documents/options'

/**
 * Couverture décorative d’un PDF (maquette) : feuille A4 au coin replié, bande de zellige en haut
 * (motif selon le type de document), année en Zilla Slab et mention « PDF ». Masquée aux
 * technologies d’assistance : le titre et la méta du document disent déjà tout.
 *
 * Les tailles suivent la largeur de la feuille (unités de conteneur) : la même couverture sert
 * dans la liste (88, 64 ou 56 px) et dans la carte du bandeau d’article (136 ou 92 px).
 */
export function DocumentCover({
  documentType,
  year,
  className,
  shadow = true,
}: {
  documentType: DocumentType
  year: string | null
  /** Largeur de la feuille (ex. `w-[88px]`). */
  className?: string
  /** Ombre portée de la feuille (retirée quand le parent dessine la sienne). */
  shadow?: boolean
}) {
  const zellige = zelligeAt(Math.max(0, documentTypes.indexOf(documentType)))
  return (
    <div
      aria-hidden="true"
      className={cx(
        '@container',
        shadow && 'drop-shadow-[0_6px_12px_rgb(17_34_90/0.16)]',
        className,
      )}
    >
      <div className="relative aspect-[1/1.414] overflow-hidden rounded-[3px] bg-white text-blue-ribbon-950 [clip-path:polygon(0_0,calc(100%-18cqi)_0,100%_18cqi,100%_100%,0_100%)] rtl:[clip-path:polygon(0_18cqi,18cqi_0,100%_0,100%_100%,0_100%)]">
        <svg
          viewBox="0 0 88 56"
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
          className="absolute inset-x-0 top-0 h-[46%] w-full"
        >
          <rect width="88" height="56" fill={`url(#ajm-${zellige})`} />
        </svg>
        <span className="absolute inset-x-[9cqi] top-[52%] h-[3px] rounded-[2px] bg-blue-ribbon-100 shadow-[0_6px_0_var(--color-blue-ribbon-100)]" />
        {year ? (
          <span className="absolute inset-x-[9cqi] bottom-[25cqi] font-heading text-[24cqi] leading-none font-bold">
            {year}
          </span>
        ) : null}
        <span className="absolute start-[9cqi] bottom-[8cqi] text-[clamp(8px,11cqi,13px)] leading-none font-semibold tracking-[0.08em] text-blue-ribbon-700">
          PDF
        </span>
        {/* Coin replié, côté fin de ligne (miroir en RTL). */}
        <span className="absolute end-0 top-0 size-[18cqi] bg-[linear-gradient(225deg,transparent_50%,var(--color-blue-ribbon-200)_50%)] rtl:bg-[linear-gradient(135deg,transparent_50%,var(--color-blue-ribbon-200)_50%)]" />
      </div>
    </div>
  )
}
