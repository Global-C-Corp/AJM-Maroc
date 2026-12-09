import { describe, expect, it } from 'vitest'

import { parseConsent, serializeConsent, toGoogleConsent } from '@/lib/consent'

describe('consentement', () => {
  it('aller-retour cookie', () => {
    const parsed = parseConsent(serializeConsent({ analytics: true, marketing: false }))
    expect(parsed?.analytics).toBe(true)
    expect(parsed?.marketing).toBe(false)
  })

  it('cookie absent ou corrompu → pas de consentement', () => {
    expect(parseConsent(undefined)).toBeNull()
    expect(parseConsent('%7Bpas-du-json')).toBeNull()
  })

  it('refus par défaut (Consent Mode v2)', () => {
    const denied = toGoogleConsent(null)
    expect(denied.analytics_storage).toBe('denied')
    expect(denied.ad_storage).toBe('denied')
    expect(denied.ad_user_data).toBe('denied')
    expect(denied.ad_personalization).toBe('denied')
    expect(toGoogleConsent({ analytics: true, marketing: false }).analytics_storage).toBe('granted')
  })
})
