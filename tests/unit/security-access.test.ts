import { describe, expect, it, vi } from 'vitest'
import type { AccessArgs } from 'payload'

import { adminOrSelf, administrators } from '@/access'
import { publicMediaRead } from '@/access/media'

const actor = (role?: 'admin' | 'editor', id = 7, target?: number | string) =>
  ({ req: { user: role ? { id, role } : null }, id: target }) as unknown as AccessArgs

describe('user account access', () => {
  it('limits create and delete to administrators', () => {
    expect(administrators(actor('admin'))).toBe(true)
    expect(administrators(actor('editor'))).toBe(false)
    expect(administrators(actor())).toBe(false)
  })
  it('allows self updates, denies updates to other accounts, filters bulk updates', () => {
    expect(adminOrSelf(actor('admin', 7, 8))).toBe(true)
    expect(adminOrSelf(actor('editor', 7, '7'))).toBe(true)
    expect(adminOrSelf(actor('editor', 7, 8))).toBe(false)
    expect(adminOrSelf(actor('editor'))).toEqual({ id: { equals: 7 } })
    expect(adminOrSelf(actor())).toBe(false)
  })
})

describe('media access', () => {
  it('allows authenticated editors to access drafts', async () => {
    expect(await publicMediaRead(actor('editor'))).toBe(true)
  })
  it('limits anonymous PDF reads to attachments on published content', async () => {
    const find = vi
      .fn()
      .mockResolvedValueOnce({ docs: [{ attachments: [{ file: 12 }] }] })
      .mockResolvedValueOnce({ docs: [{ attachments: [{ file: 13 }, { file: 12 }] }] })
    const args = { req: { user: null, payload: { find } } } as unknown as AccessArgs
    const expected = {
      or: [{ mimeType: { not_equals: 'application/pdf' } }, { id: { in: [12, 13] } }],
    }
    expect(await publicMediaRead(args)).toEqual(expected)
    expect(await publicMediaRead(args)).toEqual(expected)
    expect(find).toHaveBeenCalledTimes(2)
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'projects',
        where: { active: { equals: true } },
        depth: 0,
      }),
    )
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'posts',
        where: { status: { equals: 'published' } },
        depth: 0,
      }),
    )
  })
  it('excludes every PDF if no published attachment exists', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [] })
    expect(
      await publicMediaRead({ req: { user: null, payload: { find } } } as unknown as AccessArgs),
    ).toEqual({ mimeType: { not_equals: 'application/pdf' } })
  })
})
