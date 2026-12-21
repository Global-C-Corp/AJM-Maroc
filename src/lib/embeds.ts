/**
 * Fournisseurs autorisés pour les blocs Vidéo / Embed du rich text.
 * Aucun HTML arbitraire n’est accepté : uniquement une URL d’un fournisseur connu,
 * convertie en URL d’iframe. Le contenu tiers n’est chargé qu’après action de l’utilisateur.
 */
export type EmbedProvider = {
  id: string
  name: string
  /** Retourne l’URL d’iframe, ou null si l’URL ne correspond pas. */
  toEmbedUrl: (url: URL) => string | null
}

const youtube: EmbedProvider = {
  id: 'youtube',
  name: 'YouTube',
  toEmbedUrl(url) {
    const host = url.hostname.replace(/^www\./, '')
    let id: string | null = null
    if (host === 'youtu.be') id = url.pathname.slice(1)
    else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (url.pathname === '/watch') id = url.searchParams.get('v')
      else if (url.pathname.startsWith('/embed/') || url.pathname.startsWith('/shorts/'))
        id = url.pathname.split('/')[2] ?? null
    }
    return id && /^[\w-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null
  },
}

const vimeo: EmbedProvider = {
  id: 'vimeo',
  name: 'Vimeo',
  toEmbedUrl(url) {
    const host = url.hostname.replace(/^www\./, '')
    if (host !== 'vimeo.com' && host !== 'player.vimeo.com') return null
    const id = url.pathname.split('/').find((part) => /^\d+$/.test(part))
    return id ? `https://player.vimeo.com/video/${id}?dnt=1` : null
  },
}

const googleMaps: EmbedProvider = {
  id: 'google-maps',
  name: 'Google Maps',
  toEmbedUrl(url) {
    const host = url.hostname.replace(/^www\./, '')
    if (
      (host === 'google.com' || host === 'maps.google.com') &&
      url.pathname.startsWith('/maps/embed')
    )
      return url.toString()
    return null
  },
}

const soundcloud: EmbedProvider = {
  id: 'soundcloud',
  name: 'SoundCloud',
  toEmbedUrl(url) {
    if (url.hostname.replace(/^www\./, '') !== 'soundcloud.com') return null
    return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url.toString())}&visual=false`
  },
}

const spotify: EmbedProvider = {
  id: 'spotify',
  name: 'Spotify',
  toEmbedUrl(url) {
    if (url.hostname !== 'open.spotify.com') return null
    const [, type, id] = url.pathname.split('/')
    return type && id && /^(track|album|playlist|episode|show)$/.test(type)
      ? `https://open.spotify.com/embed/${type}/${id}`
      : null
  },
}

/**
 * Publication ou vidéo Facebook publique, via le plugin officiel « Embedded Posts » en iframe
 * (aucun SDK JavaScript). Seules les URL canoniques sont acceptées : les liens courts
 * `/share/…` ne sont pas lus par le plugin, il faut l’URL donnée par « Intégrer » sur Facebook.
 */
const facebook: EmbedProvider = {
  id: 'facebook',
  name: 'Facebook',
  toEmbedUrl(url) {
    const host = url.hostname.replace(/^(www|m|web)\./, '')
    if (host !== 'facebook.com') return null
    let path = url.pathname
    // Forme canonique avec un slug de texte : /<page>/posts/<slug>/<id>/ → /<page>/posts/<id>
    const post = path.match(/^\/([\w.-]+)\/posts\/(?:[^/]+\/)?([\w.-]+)\/?$/)
    if (post) path = `/${post[1]}/posts/${post[2]}`
    const isVideo = /^\/[\w.-]+\/videos\/(?:[^/]+\/)?\d+\/?$/.test(path) || path === '/video.php'
    const isPost =
      Boolean(post) ||
      /^\/[\w.-]+\/photos\/[\w./-]+$/.test(path) ||
      /^\/photos?\/[\w./-]+$/.test(path) ||
      path === '/permalink.php' ||
      path === '/photo.php'
    if (!isVideo && !isPost) return null
    // On ne garde que les paramètres qui identifient la publication (pas de traceurs).
    const params = new URLSearchParams()
    for (const key of ['story_fbid', 'id', 'fbid', 'v']) {
      const value = url.searchParams.get(key)
      if (value && /^[\w.-]+$/.test(value)) params.set(key, value)
    }
    const query = params.toString()
    const href = `https://www.facebook.com${path}${query ? `?${query}` : ''}`
    const plugin = isVideo ? 'video' : 'post'
    return `https://www.facebook.com/plugins/${plugin}.php?href=${encodeURIComponent(href)}&show_text=true&width=500`
  },
}

export const videoProviders = [youtube, vimeo]
export const embedProviders = [youtube, vimeo, googleMaps, soundcloud, spotify, facebook]

export function resolveEmbed(
  raw: unknown,
  providers: EmbedProvider[] = embedProviders,
): { provider: EmbedProvider; src: string; original: string } | null {
  if (typeof raw !== 'string') return null
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  if (url.protocol !== 'https:') return null
  for (const provider of providers) {
    const src = provider.toEmbedUrl(url)
    if (src) return { provider, src, original: url.toString() }
  }
  return null
}
