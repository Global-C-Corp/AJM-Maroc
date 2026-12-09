import { Fragment } from 'react'

/**
 * Texte multiligne en écriture latine (adresse…) inséré dans une page qui peut être RTL :
 * chaque ligne est isolée en LTR (ordre des numéros préservé) tout en suivant l’alignement du parent.
 */
export function LtrLines({ text }: { text: string }) {
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map((line, i) => (
      <Fragment key={i}>
        {i > 0 ? <br /> : null}
        <span dir="ltr">{line}</span>
      </Fragment>
    ))
}
