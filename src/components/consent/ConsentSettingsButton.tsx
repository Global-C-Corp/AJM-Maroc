'use client'

import { OPEN_CONSENT_EVENT } from '@/lib/consent'

export function ConsentSettingsButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className="underline-offset-4 hover:text-on-brand hover:underline"
    >
      {label}
    </button>
  )
}
