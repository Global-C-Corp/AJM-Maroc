/**
 * Consentement cookies — stockage first-party (cookie `ajm_consent`).
 * Catégories : nécessaires (toujours), mesure d’audience, marketing / contenus tiers.
 * Documentation des cookies : docs/COOKIES.md.
 */
export const CONSENT_COOKIE = 'ajm_consent'
export const CONSENT_VERSION = 1
/** 6 mois : le choix est redemandé ensuite. */
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 182
export const OPEN_CONSENT_EVENT = 'ajm:open-consent'
export const CONSENT_CHANGED_EVENT = 'ajm:consent-changed'

export type ConsentState = { v: number; analytics: boolean; marketing: boolean; ts: number }
export type ConsentMode = 'basic' | 'advanced'

export function parseConsent(raw: string | undefined | null): ConsentState | null {
  if (!raw) return null
  try {
    const value = JSON.parse(decodeURIComponent(raw)) as Partial<ConsentState>
    if (value.v !== CONSENT_VERSION) return null
    return {
      v: CONSENT_VERSION,
      analytics: value.analytics === true,
      marketing: value.marketing === true,
      ts: typeof value.ts === 'number' ? value.ts : Date.now(),
    }
  } catch {
    return null
  }
}

export function serializeConsent(state: Omit<ConsentState, 'v' | 'ts'>): string {
  return encodeURIComponent(
    JSON.stringify({
      v: CONSENT_VERSION,
      analytics: state.analytics,
      marketing: state.marketing,
      ts: Date.now(),
    }),
  )
}

/** Signaux Google Consent Mode v2. */
export function toGoogleConsent(state: Pick<ConsentState, 'analytics' | 'marketing'> | null) {
  const ad = state?.marketing ? 'granted' : 'denied'
  return {
    analytics_storage: state?.analytics ? 'granted' : 'denied',
    ad_storage: ad,
    ad_user_data: ad,
    ad_personalization: ad,
  } as const
}

/**
 * Script inline exécuté avant GTM : état par défaut « refusé », puis restauration
 * du choix mémorisé. Aucune donnée personnelle.
 */
export function consentBootstrapScript(): string {
  return `(function(){window.dataLayer=window.dataLayer||[];function g(){dataLayer.push(arguments)}window.gtag=window.gtag||g;g('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});try{var m=document.cookie.match(/(?:^|; )${CONSENT_COOKIE}=([^;]*)/);if(m){var c=JSON.parse(decodeURIComponent(m[1]));if(c&&c.v===${CONSENT_VERSION}){var a=c.marketing?'granted':'denied';g('consent','update',{analytics_storage:c.analytics?'granted':'denied',ad_storage:a,ad_user_data:a,ad_personalization:a})}}}catch(e){}})();`
}
