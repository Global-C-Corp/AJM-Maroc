'use client'

import { useField } from '@payloadcms/ui'

import { countWords } from '@/lib/projects/completeness'

type Props = { unit: 'words' | 'chars'; min: number | null; max: number }

/** Compteur sous un champ texte : mots ou caractères, avec la cible éditoriale. */
export function LengthHint({ unit, min, max }: Props) {
  const { value } = useField<string>()
  const text = typeof value === 'string' ? value : ''
  const count = unit === 'words' ? countWords(text) : text.length
  const label = unit === 'words' ? 'mots' : 'caractères'
  const target = min === null ? `max. ${max}` : `cible ${min}–${max}`
  const ok = count === 0 || ((min === null || count >= min) && count <= max)
  return (
    <p
      aria-live="polite"
      style={{
        margin: '6px 0 0',
        fontSize: 13,
        color: ok ? 'var(--theme-elevation-600)' : 'var(--theme-error-500)',
      }}
    >
      {count} {label} ({target})
    </p>
  )
}
