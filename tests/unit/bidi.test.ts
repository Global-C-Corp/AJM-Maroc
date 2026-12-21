import { describe, expect, it } from 'vitest'

import { isolateLtr } from '@/lib/i18n/bidi'

describe('isolateLtr', () => {
  it('isole téléphones, e-mails et URL', () => {
    expect(isolateLtr('Nacima Kerouad +212 6 46 73 04 06')).toEqual([
      'Nacima Kerouad ',
      { ltr: '+212 6 46 73 04 06' },
    ])
    expect(
      isolateLtr('Myriam Mesmoudi + 212 6 64 47 53 47 ؛ jewishdaysoftangier@gmail.com'),
    ).toEqual([
      'Myriam Mesmoudi ',
      { ltr: '+ 212 6 64 47 53 47' },
      ' ؛ ',
      { ltr: 'jewishdaysoftangier@gmail.com' },
    ])
    expect(isolateLtr('راجعوا https://ajm-maroc.org/ar/ للمزيد')).toEqual([
      'راجعوا ',
      { ltr: 'https://ajm-maroc.org/ar/' },
      ' للمزيد',
    ])
  })

  it('laisse intacts les dates et nombres courts', () => {
    expect(isolateLtr('من 12 إلى 14 مارس 2022')).toEqual(['من 12 إلى 14 مارس 2022'])
    expect(isolateLtr('')).toEqual([''])
  })
})
