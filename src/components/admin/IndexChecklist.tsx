'use client'

import { useFormFields, useLocale } from '@payloadcms/ui'

import type { Completeness, CriterionId } from '@/lib/projects/completeness'

const criterionLabels: Record<CriterionId, string> = {
  identity: 'Identité (nom, définition 40–70 mots, slug)',
  evidence: 'Preuves (étapes, chiffres sourcés, sources, lieux)',
  originalValue: 'Valeur propre AJM (validation, intertitres H2)',
  entity: 'Entité (au moins un article publié)',
  language: 'Langue relue (et à jour du français)',
}

const overrideLabels = {
  'force-noindex': 'Forcé en noindex.',
  'force-index': 'Indexation forcée par un administrateur.',
  'force-index-refused': 'Forçage refusé : motif manquant.',
  'force-index-language':
    'Forçage sans effet dans cette langue : traduction non relue ou relue avant la dernière modification du français.',
} as const

/**
 * Barre latérale « Indexation » : état des 5 critères pour la locale affichée, tel que calculé au
 * dernier enregistrement (outil des rédacteurs AJM).
 */
export function IndexChecklist() {
  const locale = useLocale()
  const stored = useFormFields(([fields]) => fields?.indexMissing?.value) as
    (Completeness & { evaluatedAt?: string }) | null | undefined
  const status = useFormFields(([fields]) => fields?.indexStatus?.value) as string | undefined

  return (
    <div style={{ marginBottom: 24 }}>
      <p style={{ fontWeight: 600, margin: '0 0 8px' }}>
        Indexation ({String(locale?.code ?? 'fr').toUpperCase()}) :{' '}
        <span
          style={{
            color: status === 'index' ? 'var(--theme-success-500)' : 'var(--theme-error-500)',
          }}
        >
          {status === 'index' ? 'indexable' : 'noindex'}
        </span>
      </p>
      {stored?.criteria?.length ? (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, fontSize: 13 }}>
          {stored.criteria.map((c) => (
            <li key={c.id} style={{ marginBottom: 8 }}>
              <span aria-hidden="true">{c.ok ? '✓' : '✗'}</span>{' '}
              <span style={{ fontWeight: 600 }}>{criterionLabels[c.id]}</span>
              <span className="sr-only">{c.ok ? ' : rempli' : ' : manquant'}</span>
              {c.missing.length ? (
                <ul
                  style={{
                    margin: '4px 0 0 18px',
                    padding: 0,
                    color: 'var(--theme-elevation-600)',
                  }}
                >
                  {c.missing.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p style={{ fontSize: 13, margin: 0 }}>Calculé au prochain enregistrement.</p>
      )}
      {stored?.override ? (
        <p style={{ fontSize: 13, margin: '8px 0 0' }}>{overrideLabels[stored.override]}</p>
      ) : null}
      {stored?.evaluatedAt ? (
        <p style={{ fontSize: 12, margin: '8px 0 0', color: 'var(--theme-elevation-500)' }}>
          État au dernier enregistrement ({new Date(stored.evaluatedAt).toLocaleString('fr-FR')}).
        </p>
      ) : null}
    </div>
  )
}
