import Link from 'next/link'
import type { ReactNode } from 'react'

import { cx } from '@/lib/cx'

import { Glyph } from './Glyph'

type Props = {
  href: string
  children: ReactNode
  className?: string
  arrow?: boolean
  /** Libellé lu par les lecteurs d’écran pour « nouvel onglet ». */
  externalLabel?: string
  hrefLang?: string
  lang?: string
}

const isExternal = (href: string) => /^https?:\/\//.test(href)

/** AJMLink — lien texte. Les liens externes s’ouvrent dans un nouvel onglet, annoncé. */
export function AJMLink({
  href,
  children,
  className,
  arrow,
  externalLabel,
  hrefLang,
  lang,
}: Props) {
  const classes = cx(
    'inline-flex items-center gap-1.5 font-medium text-brand underline decoration-blue-ribbon-300 decoration-2 underline-offset-4 transition-colors hover:text-brand-hover hover:decoration-current',
    className,
  )
  if (isExternal(href)) {
    return (
      <a
        href={href}
        className={classes}
        target="_blank"
        rel="noopener noreferrer"
        hrefLang={hrefLang}
        lang={lang}
      >
        {children}
        <Glyph name="external" size={16} />
        {externalLabel ? <span className="visually-hidden">{externalLabel}</span> : null}
      </a>
    )
  }
  return (
    <Link href={href} className={classes} hrefLang={hrefLang} lang={lang}>
      {children}
      {arrow ? <Glyph name="arrow-right" size={16} /> : null}
    </Link>
  )
}
