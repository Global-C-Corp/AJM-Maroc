'use client'

import Link from 'next/link'

import { SystemPage } from '@/components/layout/SystemPage'
import { buttonClasses } from '@/components/ui/Button'
import { homePath, newsPath } from '@/lib/i18n/routes'
import { systemLabels } from '@/lib/i18n/system'

/** 404 localisée (Next.js ajoute automatiquement `noindex`). */
export default function NotFound() {
  return (
    <SystemPage>
      {(locale) => {
        const t = systemLabels[locale].notFound
        return (
          <>
            <p className="font-heading text-display-l text-brand" aria-hidden="true">
              404
            </p>
            <h1 className="text-section text-fg">{t.title}</h1>
            <p className="text-body-l text-fg-muted">{t.text}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <Link href={homePath(locale)} className={buttonClasses('primary')}>
                {t.backHome}
              </Link>
              <Link href={newsPath(locale)} className={buttonClasses('secondary')}>
                {t.seeNews}
              </Link>
            </div>
          </>
        )
      }}
    </SystemPage>
  )
}
