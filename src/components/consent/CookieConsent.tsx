'use client'

import { Checkbox } from '@base-ui/react/checkbox'
import { Dialog } from '@base-ui/react/dialog'
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'

import { Glyph } from '@/components/ui/Glyph'
import {
  CONSENT_CHANGED_EVENT,
  CONSENT_COOKIE,
  CONSENT_MAX_AGE,
  type ConsentMode,
  type ConsentState,
  OPEN_CONSENT_EVENT,
  parseConsent,
  serializeConsent,
  toGoogleConsent,
} from '@/lib/consent'
import type { Dictionary } from '@/lib/i18n'

type Labels = Dictionary['consent']

type Props = {
  labels: Labels
  closeLabel: string
  gtmId: string | null
  mode: ConsentMode
}

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

/** Cookie de consentement comme source externe (useSyncExternalStore) : `null` côté serveur. */
function subscribeConsent(callback: () => void) {
  window.addEventListener(CONSENT_CHANGED_EVENT, callback)
  return () => window.removeEventListener(CONSENT_CHANGED_EVENT, callback)
}
function readConsentCookie(): string {
  return document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`))?.[1] ?? ''
}
function serverConsentCookie(): string | null {
  return null
}

function loadGtm(gtmId: string) {
  if (document.getElementById('ajm-gtm')) return
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  const script = document.createElement('script')
  script.id = 'ajm-gtm'
  script.async = true
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`
  document.head.appendChild(script)
}

/**
 * Bandeau + préférences de consentement.
 * - Sans conteneur GTM configuré, aucun cookie non nécessaire n’est déposé : pas de bandeau,
 *   mais « Gérer les cookies » reste disponible.
 * - Mode Basic : GTM n’est chargé qu’après consentement « mesure d’audience ».
 * - Mode Advanced : GTM est chargé avec les signaux refusés par défaut, puis mis à jour.
 */
export function CookieConsent({ labels, closeLabel, gtmId, mode }: Props) {
  const raw = useSyncExternalStore(subscribeConsent, readConsentCookie, serverConsentCookie)
  const ready = raw !== null
  const consent: ConsentState | null = useMemo(() => (raw ? parseConsent(raw) : null), [raw])
  const [prefsOpen, setPrefsOpen] = useState(false)
  const [draft, setDraft] = useState({ analytics: false, marketing: false })

  const openPreferences = useCallback(() => {
    setDraft({ analytics: consent?.analytics ?? false, marketing: consent?.marketing ?? false })
    setPrefsOpen(true)
  }, [consent])

  useEffect(() => {
    window.addEventListener(OPEN_CONSENT_EVENT, openPreferences)
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, openPreferences)
  }, [openPreferences])

  // Chargement des tags selon le consentement.
  useEffect(() => {
    if (!ready || !gtmId) return
    if (mode === 'advanced' || consent?.analytics || consent?.marketing) loadGtm(gtmId)
  }, [ready, gtmId, mode, consent])

  const save = useCallback((next: { analytics: boolean; marketing: boolean }) => {
    const secure = window.location.protocol === 'https:' ? '; Secure' : ''
    document.cookie = `${CONSENT_COOKIE}=${serializeConsent(next)}; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax${secure}`
    setDraft(next)
    window.gtag?.('consent', 'update', toGoogleConsent(next))
    window.dispatchEvent(
      new CustomEvent(CONSENT_CHANGED_EVENT, { detail: parseConsent(readConsentCookie()) }),
    )
    setPrefsOpen(false)
  }, [])

  const showBanner = ready && Boolean(gtmId) && consent === null && !prefsOpen

  return (
    <>
      {showBanner ? (
        <section
          aria-labelledby="consent-title"
          className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-3xl rounded-lg border border-border bg-surface p-5 shadow-raised sm:inset-x-6 sm:bottom-6"
        >
          <h2 id="consent-title" className="font-heading text-h3">
            {labels.title}
          </h2>
          <p className="mt-2 text-body-s text-fg-muted">{labels.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="min-h-11 rounded-md bg-brand px-4 text-button text-on-brand hover:bg-brand-hover"
              onClick={() => save({ analytics: true, marketing: true })}
            >
              {labels.acceptAll}
            </button>
            <button
              type="button"
              className="min-h-11 rounded-md border border-brand px-4 text-button text-brand hover:bg-bg-subtle"
              onClick={() => save({ analytics: false, marketing: false })}
            >
              {labels.rejectAll}
            </button>
            <button
              type="button"
              className="min-h-11 rounded-md px-4 text-button text-brand underline underline-offset-4 hover:bg-bg-subtle"
              onClick={openPreferences}
            >
              {labels.customize}
            </button>
          </div>
        </section>
      ) : null}

      <Dialog.Root open={prefsOpen} onOpenChange={setPrefsOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-deep/40 transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
          <Dialog.Popup className="fixed start-1/2 top-1/2 z-50 max-h-[90dvh] w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg bg-surface p-6 shadow-raised rtl:translate-x-1/2">
            <div className="flex items-start justify-between gap-4">
              <Dialog.Title className="font-heading text-h3">
                {labels.preferencesTitle}
              </Dialog.Title>
              <Dialog.Close
                aria-label={closeLabel}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-bg-subtle"
              >
                <Glyph name="close" size={20} />
              </Dialog.Close>
            </div>
            <Dialog.Description className="mt-2 text-body-s text-fg-muted">
              {labels.description}
            </Dialog.Description>

            <ul className="mt-5 flex flex-col divide-y divide-border rounded-md border border-border">
              <ConsentRow
                title={labels.categories.necessary}
                text={labels.categories.necessaryText}
                checked
                disabled
                badge={labels.always}
              />
              <ConsentRow
                title={labels.categories.analytics}
                text={labels.categories.analyticsText}
                checked={draft.analytics}
                onChange={(analytics) => setDraft((d) => ({ ...d, analytics }))}
              />
              <ConsentRow
                title={labels.categories.marketing}
                text={labels.categories.marketingText}
                checked={draft.marketing}
                onChange={(marketing) => setDraft((d) => ({ ...d, marketing }))}
              />
            </ul>

            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                className="min-h-11 rounded-md border border-brand px-4 text-button text-brand hover:bg-bg-subtle"
                onClick={() => save({ analytics: false, marketing: false })}
              >
                {labels.rejectAll}
              </button>
              <button
                type="button"
                className="min-h-11 rounded-md bg-brand px-4 text-button text-on-brand hover:bg-brand-hover"
                onClick={() => save(draft)}
              >
                {labels.save}
              </button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}

function ConsentRow({
  title,
  text,
  checked,
  disabled,
  badge,
  onChange,
}: {
  title: string
  text: string
  checked: boolean
  disabled?: boolean
  badge?: string
  onChange?: (value: boolean) => void
}) {
  const id = `consent-${title.replace(/\W+/g, '-').toLowerCase()}`
  return (
    <li className="flex items-start gap-4 p-4">
      <Checkbox.Root
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(value) => onChange?.(value)}
        aria-describedby={`${id}-text`}
        className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-sm border-2 border-brand bg-surface data-[checked]:bg-brand data-[disabled]:opacity-60"
      >
        <Checkbox.Indicator className="text-on-brand">
          <Glyph name="check" size={16} />
        </Checkbox.Indicator>
      </Checkbox.Root>
      <div className="flex-1">
        <label htmlFor={id} className="flex flex-wrap items-center gap-2 font-semibold">
          {title}
          {badge ? (
            <span className="rounded-full bg-bg-subtle px-2 py-0.5 text-label text-brand-strong">
              {badge}
            </span>
          ) : null}
        </label>
        <p id={`${id}-text`} className="mt-1 text-body-s text-fg-muted">
          {text}
        </p>
      </div>
    </li>
  )
}
