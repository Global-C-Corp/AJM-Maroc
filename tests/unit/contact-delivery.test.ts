import { afterEach, describe, expect, it, vi } from 'vitest'

import { getContactDelivery } from '@/lib/contact/delivery'

afterEach(() => vi.unstubAllEnvs())

describe('contact delivery availability', () => {
  it('returns no provider in production, even when log is configured', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('CONTACT_DELIVERY', 'log')
    expect(getContactDelivery()).toBeNull()
  })
  it.each(['', 'unknown', 'constructor', '__proto__'])(
    'rejects unavailable provider %s',
    (name) => {
      vi.stubEnv('CONTACT_DELIVERY', name)
      expect(getContactDelivery()).toBeNull()
    },
  )
  it('keeps the local development provider available', () => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('CONTACT_DELIVERY', 'log')
    expect(getContactDelivery()?.name).toBe('log')
  })
})
