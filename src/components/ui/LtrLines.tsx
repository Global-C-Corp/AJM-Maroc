import { Fragment } from 'react'

import { localeMeta, type Locale } from '@/lib/i18n/config'

/**
 * Texte multiligne en écriture latine (adresse…) inséré dans une page qui peut être RTL :
 * chaque ligne est isolée en LTR (ordre des numéros préservé) tout en suivant l’alignement du parent.
 */
export function LtrLines({ text, dir = 'ltr' }: { text: string; dir?: 'ltr' | 'auto' }) {
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map((line, i) => (
      <Fragment key={i}>
        {i > 0 ? <br /> : null}
        <span dir={dir}>{line}</span>
      </Fragment>
    ))
}

/**
 * Adresse postale des Réglages (champ localisé). En arabe et en hébreu, l’adresse est rédigée
 * dans la langue de la page (sens de chaque ligne déterminé par son contenu) ; ailleurs, c’est
 * l’adresse française d’origine, marquée `lang="fr"` et isolée en LTR.
 */
export function AddressLines({ text, locale }: { text: string; locale: Locale }) {
  if (localeMeta[locale].dir === 'rtl') return <LtrLines text={text} dir="auto" />
  return (
    <span lang="fr">
      <LtrLines text={text} />
    </span>
  )
}
