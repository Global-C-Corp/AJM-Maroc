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

  it('Facebook : publication et vidéo publiques → plugin officiel en iframe', () => {
    const post = resolveEmbed(
      'https://www.facebook.com/AJMaroc/posts/pfbid02abcDEF123?__cft__[0]=tracker&mibextid=xyz',
    )
    expect(post?.provider.id).toBe('facebook')
    expect(post?.src).toBe(
      'https://www.facebook.com/plugins/post.php?href=' +
        encodeURIComponent('https://www.facebook.com/AJMaroc/posts/pfbid02abcDEF123') +
        '&show_text=true&width=500',
    )
    expect(
      resolveEmbed('https://m.facebook.com/permalink.php?story_fbid=123&id=456&ref=share')?.src,
    ).toContain(encodeURIComponent('https://www.facebook.com/permalink.php?story_fbid=123&id=456'))
    // URL canonique avec slug arabe encodé (forme renvoyée par Facebook) → id seul
    expect(
      resolveEmbed(
        'https://web.facebook.com/AmzaziSaaidOfficiel/posts/%D8%A7%D8%B3%D8%AA%D9%82%D8%A8%D9%84%D8%AA-22/1344590699257708/',
      )?.src,
    ).toContain(
      encodeURIComponent('https://www.facebook.com/AmzaziSaaidOfficiel/posts/1344590699257708'),
    )
    expect(resolveEmbed('https://www.facebook.com/AJMaroc/videos/1234567890/')?.src).toContain(
      'https://www.facebook.com/plugins/video.php?href=',
    )
  })

  it('Facebook : refuse les liens courts, les pages et les autres domaines', () => {
    expect(resolveEmbed('https://www.facebook.com/share/p/1FaQs8YFDR/')).toBeNull()
    expect(resolveEmbed('https://www.facebook.com/AJMaroc')).toBeNull()
    expect(resolveEmbed('https://facebook.com.evil.example/AJMaroc/posts/1')).toBeNull()
    expect(resolveEmbed('https://www.facebook.com/AJMaroc/posts/1', videoProviders)).toBeNull()
  })

  it('les vidéos n’acceptent pas les autres fournisseurs', () => {
    const maps = 'https://www.google.com/maps/embed?pb=abc'
    expect(resolveEmbed(maps, embedProviders)?.provider.id).toBe('google-maps')
    expect(resolveEmbed(maps, videoProviders)).toBeNull()
  })
})
