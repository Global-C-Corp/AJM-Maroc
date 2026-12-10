'use client'

import { useEffect } from 'react'

import { SystemPage } from '@/components/layout/SystemPage'
import { buttonClasses } from '@/components/ui/Button'
import { homePath } from '@/lib/i18n/routes'
import { systemLabels } from '@/lib/i18n/system'

/** Erreur inattendue (Client Component requis). Aucun détail technique n’est affiché. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <SystemPage>
      {(locale) => {
        const t = systemLabels[locale].error
        return (
          <>
            <h1 className="text-section text-fg">{t.title}</h1>
            <p className="text-body-l text-fg-muted">{t.text}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => retry()} className={buttonClasses('primary')}>
                {t.retry}
              </button>
              <a href={homePath(locale)} className={buttonClasses('secondary')}>
                {t.backHome}
              </a>
            </div>
          </>
        )
      }}
    </SystemPage>
  )
}
