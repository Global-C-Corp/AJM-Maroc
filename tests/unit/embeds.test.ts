import { describe, expect, it } from 'vitest'

import { embedProviders, resolveEmbed, videoProviders } from '@/lib/embeds'

describe('resolveEmbed', () => {
  it('YouTube → youtube-nocookie', () => {
    expect(resolveEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ')?.src).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    )
    expect(resolveEmbed('https://youtu.be/dQw4w9WgXcQ')?.provider.id).toBe('youtube')
  })

  it('Vimeo avec dnt', () => {
    expect(resolveEmbed('https://vimeo.com/76979871', videoProviders)?.src).toBe(
      'https://player.vimeo.com/video/76979871?dnt=1',
    )
  })

  it('refuse http, javascript:, HTML et domaines inconnus', () => {
    expect(resolveEmbed('http://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBeNull()
    expect(resolveEmbed('javascript:alert(1)')).toBeNull()
    expect(resolveEmbed('<iframe src="https://evil.example"></iframe>')).toBeNull()
    expect(resolveEmbed('https://evil.example/embed')).toBeNull()
    expect(resolveEmbed(42)).toBeNull()
  })

  it('les vidéos n’acceptent pas les autres fournisseurs', () => {
    const maps = 'https://www.google.com/maps/embed?pb=abc'
    expect(resolveEmbed(maps, embedProviders)?.provider.id).toBe('google-maps')
    expect(resolveEmbed(maps, videoProviders)).toBeNull()
  })
})
