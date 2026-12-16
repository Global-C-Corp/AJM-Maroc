import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { getPayload, type Payload } from 'payload'

import config from '@payload-config'
import { assertDisposableDatabase } from '../helpers/db'

const hasDb = Boolean(process.env.DATABASE_URL)
if (hasDb) assertDisposableDatabase('Tests sécurité comptes')
const context = { skipRevalidate: true }
const tag = Date.now().toString(36)

describe.skipIf(!hasDb)('sécurité des comptes', () => {
  let payload: Payload
  let admin: Awaited<ReturnType<typeof create>>
  let editor: Awaited<ReturnType<typeof create>>
  const ids: number[] = []
  async function create(role: 'admin' | 'editor', suffix: string) {
    const user = await payload.create({
      collection: 'users',
      data: {
        email: `security-${tag}-${suffix}@example.invalid`,
        password: 'Test-only-password-2026!',
        role,
      },
      overrideAccess: true,
      context,
    })
    ids.push(user.id)
    return { ...user, collection: 'users' as const }
  }
  beforeAll(async () => {
    payload = await getPayload({ config })
    admin = await create('admin', 'admin')
    editor = await create('editor', 'editor')
  })
  afterAll(async () => {
    for (const id of ids.reverse())
      await payload.delete({ collection: 'users', id, overrideAccess: true, context })
  })
  it('refuse la modification du compte admin par un rédacteur', async () => {
    await expect(
      payload.update({
        collection: 'users',
        id: admin.id,
        data: { password: 'Blocked-test-password-2026!' },
        user: editor,
        overrideAccess: false,
        context,
      }),
    ).rejects.toMatchObject({ status: 403 })
  })
  it('refuse création et suppression par un rédacteur', async () => {
    await expect(
      payload.create({
        collection: 'users',
        data: {
          email: `denied-${tag}@example.invalid`,
          password: 'Test-only-password-2026!',
          role: 'editor',
        },
        user: editor,
        overrideAccess: false,
        context,
      }),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      payload.delete({
        collection: 'users',
        id: admin.id,
        user: editor,
        overrideAccess: false,
        context,
      }),
    ).rejects.toMatchObject({ status: 403 })
  })
  it('autorise le profil propre, pas l’élévation de rôle', async () => {
    await payload.update({
      collection: 'users',
      id: editor.id,
      data: { name: 'Profil modifié', role: 'admin' },
      user: editor,
      overrideAccess: false,
      context,
    })
    const result = await payload.findByID({
      collection: 'users',
      id: editor.id,
      overrideAccess: true,
    })
    expect(result.name).toBe('Profil modifié')
    expect(result.role).toBe('editor')
  })
  it('autorise la gestion des comptes par un admin', async () => {
    const result = await payload.update({
      collection: 'users',
      id: editor.id,
      data: { name: 'Profil administré' },
      user: admin,
      overrideAccess: false,
      context,
    })
    expect(result.name).toBe('Profil administré')
  })
  it('limite la profondeur à trois', () => {
    expect(payload.config.maxDepth).toBe(3)
  })
})
