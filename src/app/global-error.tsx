'use client'

import { homePath } from '@/lib/i18n/routes'
import { systemLabels } from '@/lib/i18n/system'

/** Remplace le layout racine en cas d'échec, sans CMS, polices distantes ni CSS global. */
export default function GlobalError() {
  const t = systemLabels.fr.error
  return (
    <html lang="fr" dir="ltr">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
        <title>{t.title} — AJM</title>
      </head>
      <body
        style={{
          margin: 0,
          background: '#fff',
          color: '#171b27',
          colorScheme: 'light',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <header style={{ background: '#11225a', color: '#fff', padding: '24px' }}>
          <div
            style={{
              maxWidth: '1120px',
              margin: '0 auto',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <svg
              viewBox="0 0 36 46"
              width="30"
              height="38"
              aria-hidden="true"
              focusable="false"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            >
              <path d="M5 46V23A13 13 0 1 1 31 23V46" />
              <path d="M11 46V25A7 7 0 1 1 25 25V46" />
              <circle cx="18" cy="13" r="3" fill="#ffd528" stroke="none" />
            </svg>
            <span style={{ fontSize: '28px', fontWeight: 700 }}>AJM</span>
          </div>
        </header>
        <main
          style={{
            maxWidth: '640px',
            margin: '0 auto',
            padding: 'clamp(48px, 10vw, 112px) 24px',
            textAlign: 'center',
          }}
        >
          <h1
            style={{
              fontFamily: 'Georgia, serif',
              fontSize: 'clamp(28px, 5vw, 42px)',
              lineHeight: 1.15,
              margin: '0 0 16px',
            }}
          >
            {t.title}
          </h1>
          <p style={{ color: '#525b74', lineHeight: 1.6, margin: '0 0 24px' }}>{t.text}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px' }}>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                font: 'inherit',
                fontWeight: 600,
                cursor: 'pointer',
                background: '#0f38be',
                color: '#fff',
                border: '1px solid #0f38be',
                borderRadius: 8,
                padding: '12px 20px',
                minHeight: 44,
              }}
            >
              {t.retry}
            </button>
            <a
              href={homePath('fr')}
              style={{
                fontWeight: 600,
                border: '1px solid #0f38be',
                color: '#0f38be',
                borderRadius: 8,
                padding: '12px 20px',
                textDecoration: 'underline',
              }}
            >
              {t.backHome}
            </a>
          </div>
        </main>
      </body>
    </html>
  )
}
