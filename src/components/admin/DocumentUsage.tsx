import type { DefaultServerCellComponentProps, UIFieldServerProps } from 'payload'

import { isPdfMime } from '@/lib/documents/options'
import { findDocumentUses } from '@/lib/documents/usage'

const muted = { color: 'var(--theme-elevation-600)', fontSize: 13 } as const

/**
 * « Utilisé dans » (fiche d’un PDF) : projets et articles qui le joignent, avec statut et lien
 * vers leur édition. Composant serveur (lecture à l’ouverture de la fiche).
 */
export async function DocumentUsage({ id, payload, req }: UIFieldServerProps) {
  if (!id) {
    return (
      <div className="field-type" style={{ marginBottom: 24 }}>
        <p style={{ fontWeight: 600, margin: '0 0 6px' }}>Utilisé dans</p>
        <p style={muted}>Enregistrez le fichier pour voir les pages qui le joignent.</p>
      </div>
    )
  }
  const uses = await findDocumentUses({ payload, mediaId: id, req })
  const adminRoute = payload.config.routes.admin

  return (
    <div className="field-type" style={{ marginBottom: 24 }}>
      <p style={{ fontWeight: 600, margin: '0 0 6px' }}>Ce fichier est utilisé dans</p>
      {uses.length ? (
        <ul style={{ margin: 0, paddingInlineStart: 18, display: 'grid', gap: 4 }}>
          {uses.map((use) => (
            <li key={`${use.collection}-${use.id}`}>
              <a href={`${adminRoute}/collections/${use.collection}/${use.id}`}>
                {use.collection === 'projects' ? 'Projet' : 'Article'} {use.title}
              </a>{' '}
              <span style={muted}>({use.published ? 'publié' : 'non publié'})</span>
            </li>
          ))}
        </ul>
      ) : (
        <p style={muted}>Aucune page. Le fichier n’est pas servi sur le site.</p>
      )}
      <p style={{ ...muted, margin: '8px 0 0' }}>
        Un seul fichier dans la médiathèque : le remplacer met à jour toutes ces pages.
      </p>
    </div>
  )
}

/** Colonne « Utilisé dans » de la liste des médias : nombre de pages (PDF seulement). */
export async function DocumentUsageCell({ rowData, payload }: DefaultServerCellComponentProps) {
  const row = rowData as { id?: number | string; mimeType?: string | null }
  if (!row?.id || !isPdfMime(row.mimeType)) return <span style={muted}>—</span>
  const uses = await findDocumentUses({ payload, mediaId: row.id })
  return (
    <span>
      {uses.length === 0 ? 'Aucune page' : `${uses.length} page${uses.length > 1 ? 's' : ''}`}
    </span>
  )
}
