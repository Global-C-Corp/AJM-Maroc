/** Concatène des classes en ignorant les valeurs vides (module sans dépendance, sûr côté client). */
export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}
