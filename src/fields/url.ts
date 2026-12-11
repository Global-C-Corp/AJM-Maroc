/** URL absolue en https (ou vide). */
export function httpsUrlValidator(value: unknown): true | string {
  if (value === undefined || value === null || value === '') return true
  if (typeof value !== 'string') return 'URL invalide.'
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? true : 'L’URL doit commencer par https://'
  } catch {
    return 'URL invalide (ex. https://exemple.org).'
  }
}

/**
 * Source citée : URL https absolue, chemin interne au site (`/actualites/…`) ou ancre de la page
 * (`#editions`). Jamais `javascript:` ni URL protocolaire relative (`//…`).
 */
export function sourceUrlValidator(value: unknown, { required = false } = {}): true | string {
  if (value === undefined || value === null || value === '') {
    return required ? 'Source obligatoire (URL https, chemin /… ou ancre #…).' : true
  }
  if (typeof value !== 'string') return 'URL invalide.'
  const trimmed = value.trim()
  if (/^#[\w-]+$/.test(trimmed)) return true
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !/\s/.test(trimmed)) return true
  return httpsUrlValidator(trimmed)
}
