import { describe, expect, it } from 'vitest'

import { contactSchema, countLinks } from '@/lib/contact/schema'

const valid = {
  name: 'Sara Benali',
  email: 'sara@example.org',
  subject: 'general',
  message: 'Bonjour, je souhaite des informations.',
  consent: true,
}

describe('contactSchema', () => {
  it('accepte une demande valide', () => {
    expect(contactSchema.safeParse(valid).success).toBe(true)
  })

  it('refuse un nom contenant une URL (validations répétées : pas d’état de regex global)', () => {
    for (let i = 0; i < 3; i++) {
      expect(contactSchema.safeParse({ ...valid, name: 'http://spam.example' }).success).toBe(false)
    }
  })

  it('exige le consentement, un sujet connu et un message suffisant', () => {
    expect(contactSchema.safeParse({ ...valid, consent: false }).success).toBe(false)
    expect(contactSchema.safeParse({ ...valid, subject: 'autre' }).success).toBe(false)
    expect(contactSchema.safeParse({ ...valid, message: 'court' }).success).toBe(false)
    expect(contactSchema.safeParse({ ...valid, email: 'pas-un-email' }).success).toBe(false)
  })

  it('compte les liens', () => {
    expect(countLinks('voir https://a.org et www.b.org puis http://c.org')).toBe(3)
    expect(countLinks('aucun lien')).toBe(0)
  })
})
