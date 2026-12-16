import { describe, expect, it } from 'vitest'

import { partnerInitials, splitPartnerRows, wrapPartnerOffset } from '@/lib/partner-marquee'

describe('partner marquee', () => {
  it('alternates all partners once in source order, including odd counts', () => {
    expect(splitPartnerRows([1, 2, 3, 4, 5])).toEqual([
      [1, 3, 5],
      [2, 4],
    ])
    expect(splitPartnerRows([1])).toEqual([[1], []])
    expect(splitPartnerRows([])).toEqual([[], []])
  })
  it('uses neutral initials, not invented logos', () => {
    expect(partnerInitials('Conseil de la Communauté Marocaine à l’Étranger')).toBe('CCMÉ')
    expect(partnerInitials('UM6P')).toBe('UM6P')
    expect(partnerInitials('')).toBe('—')
  })
  it('wraps both directions without invalid offsets', () => {
    expect(wrapPartnerOffset(105, 100)).toBe(5)
    expect(wrapPartnerOffset(-5, 100)).toBe(95)
    expect(wrapPartnerOffset(42, 0)).toBe(0)
  })
})
