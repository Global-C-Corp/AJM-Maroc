/** Onglet « Documents » : règles éditoriales avant de joindre un PDF (statiques). */
export function AttachmentsGuide() {
  return (
    <div
      className="field-type"
      style={{
        marginBottom: 24,
        padding: '14px 18px',
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: 6,
        background: 'var(--theme-elevation-50)',
      }}
    >
      <p style={{ fontWeight: 600, margin: '0 0 8px' }}>Avant de joindre un PDF</p>
      <ol style={{ margin: 0, paddingInlineStart: 20, display: 'grid', gap: 4 }}>
        <li>
          Il a été produit pour ce projet ou cette édition, pas seulement parce qu’il le cite.
        </li>
        <li>Les faits importants du PDF sont aussi écrits sur la page.</li>
        <li>
          Nom public en minuscules : <code>ajm-madem-voyage-etude-2018.pdf</code>.
        </li>
        <li>Titre renseigné dans les propriétés du PDF.</li>
        <li>Langue du document choisie.</li>
      </ol>
    </div>
  )
}
