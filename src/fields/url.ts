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
