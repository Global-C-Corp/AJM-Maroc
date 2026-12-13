'use client'

import { useField } from '@payloadcms/ui'

import { hasYearSegment, isValidPublicFilename } from '@/lib/documents/filename'

const hint = { margin: '6px 0 0', fontSize: 13 } as const

/**
 * Sous le champ « Nom public » d’un PDF : adresse publique, avertissement sans année
 * (pas une erreur), et rappel de la redirection quand le nom enregistré change.
 */
export function PublicFilenameHint() {
  const { value, initialValue } = useField<string>()
  const name = typeof value === 'string' ? value : ''
  if (!name) return null
  const valid = isValidPublicFilename(name)
  const changed = typeof initialValue === 'string' && initialValue !== '' && initialValue !== name

  return (
    <div aria-live="polite">
      <p style={{ ...hint, color: 'var(--theme-elevation-600)' }}>
        Adresse publique : <code>/documents/{name}</code>
      </p>
      {valid && !hasYearSegment(name) ? (
        <p style={{ ...hint, color: 'var(--theme-warning-650, var(--theme-elevation-800))' }}>
          Aucune année sur 4 chiffres dans le nom : ajoutez-la si le document est daté (ex.
          ajm-madem-voyage-etude-2018.pdf).
        </p>
      ) : null}
      {changed ? (
        <p style={{ ...hint, color: 'var(--theme-elevation-800)' }}>
          L’ancienne adresse redirigera vers la nouvelle.
        </p>
      ) : null}
    </div>
  )
}
