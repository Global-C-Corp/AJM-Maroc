'use client'

import { OPEN_CONSENT_EVENT } from '@/lib/consent'

export function ConsentSettingsButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className="inline-flex min-h-9 items-center underline-offset-4 hover:text-white hover:underline"
    >
      {label}
    </button>
  )
}
