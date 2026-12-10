/** Catégories de partenaires (section « Partenaires » de la landing, maquette). Module pur. */
export const partnerCategoryOptions = [
  { label: 'Institutions publiques', value: 'institution' },
  { label: 'Universités', value: 'university' },
  { label: 'Fondations et ONG', value: 'foundation' },
  { label: 'Communautés', value: 'community' },
  { label: 'Autres', value: 'other' },
] as const

export type PartnerCategory = (typeof partnerCategoryOptions)[number]['value']
