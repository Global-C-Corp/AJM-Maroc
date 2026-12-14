'use client'

import { useDocumentInfo, useField, useFormFields } from '@payloadcms/ui'
import { useCallback, useEffect, useRef, useState } from 'react'

/** Largeur de la vignette (px) ; la hauteur suit le ratio réel de la page 1. */
const THUMBNAIL_WIDTH = 480
const WEBP_QUALITY = 0.82

type Status = { kind: 'idle' | 'working' | 'done' | 'error'; message?: string }

type PdfjsModule = typeof import('pdfjs-dist')
let pdfjsPromise: Promise<PdfjsModule> | null = null

/** `pdfjs-dist` chargé à la demande, dans l’admin seulement (jamais dans le bundle public). */
function loadPdfjs(): Promise<PdfjsModule> {
  pdfjsPromise ??= import('pdfjs-dist').then((pdfjs) => {
    if (!pdfjs.GlobalWorkerOptions.workerPort) {
      pdfjs.GlobalWorkerOptions.workerPort = new Worker(
        new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url),
        { type: 'module' },
      )
    }
    return pdfjs
  })
  return pdfjsPromise
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))
}

/** Rend la page 1 du PDF en image (WebP, repli JPEG si le navigateur refuse le WebP). */
async function renderFirstPage(pdfData: ArrayBuffer): Promise<Blob> {
  const pdfjs = await loadPdfjs()
  // pdfjs 6 n’évalue plus de code (ancienne option `isEvalSupported` supprimée) ; aucun script
  // du PDF n’est exécuté hors de la visionneuse complète.
  const task = pdfjs.getDocument({ data: new Uint8Array(pdfData) })
  try {
    const pdf = await task.promise
    const page = await pdf.getPage(1)
    const base = page.getViewport({ scale: 1 })
    const viewport = page.getViewport({ scale: THUMBNAIL_WIDTH / base.width })
    const canvas = document.createElement('canvas')
    canvas.width = THUMBNAIL_WIDTH
    canvas.height = Math.round(viewport.height)
    await page.render({ canvas, viewport, background: '#ffffff' }).promise
    const webp = await canvasToBlob(canvas, 'image/webp', WEBP_QUALITY)
    if (webp && webp.type === 'image/webp') return webp
    const jpeg = await canvasToBlob(canvas, 'image/jpeg', WEBP_QUALITY)
    if (!jpeg) throw new Error('export image impossible')
    return jpeg
  } finally {
    await task.destroy()
  }
}

/**
 * Fiche d’un PDF : génère la vignette (page 1) dans le navigateur de l’éditeur, l’importe
 * dans la médiathèque puis la relie au champ `thumbnail`. Lancé automatiquement quand la
 * vignette est vide ; bouton pour régénérer après remplacement du fichier.
 */
export function PdfThumbnailField() {
  const { id } = useDocumentInfo()
  const fileUrl = useFormFields(([fields]) => fields?.url?.value) as string | undefined
  const publicFilename = useFormFields(([fields]) => fields?.publicFilename?.value) as
    string | undefined
  const { value: thumbnail, setValue } = useField<number | { id: number } | null>({
    path: 'thumbnail',
  })
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const autoTried = useRef(false)

  const generate = useCallback(async () => {
    if (!id || !fileUrl || !publicFilename) return
    setStatus({ kind: 'working', message: 'Génération de la vignette depuis la page 1…' })
    try {
      const response = await fetch(fileUrl, { credentials: 'include' })
      if (!response.ok) throw new Error(`lecture du PDF impossible (${response.status})`)
      const image = await renderFirstPage(await response.arrayBuffer())
      const extension = image.type === 'image/webp' ? 'webp' : 'jpg'
      const base = publicFilename.replace(/\.pdf$/, '')

      const form = new FormData()
      form.append('file', new File([image], `${base}-vignette.${extension}`, { type: image.type }))
      form.append(
        '_payload',
        JSON.stringify({ alt: `Page de couverture : ${publicFilename}`, generatedFor: Number(id) }),
      )
      const created = await fetch('/api/media?locale=fr', {
        method: 'POST',
        body: form,
        credentials: 'include',
      })
      if (!created.ok) throw new Error(`import de la vignette refusé (${created.status})`)
      const { doc } = (await created.json()) as { doc: { id: number } }

      const linked = await fetch(`/api/media/${id}?locale=fr`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ thumbnail: doc.id }),
        credentials: 'include',
      })
      if (!linked.ok) {
        // Image importée mais non reliée : supprimée pour ne pas laisser d’orphelin.
        await fetch(`/api/media/${doc.id}`, { method: 'DELETE', credentials: 'include' })
        throw new Error(`liaison de la vignette refusée (${linked.status})`)
      }
      // Déjà enregistré : la valeur est reportée dans le formulaire sans le marquer modifié.
      setValue(doc.id, true)
      setStatus({ kind: 'done', message: 'Vignette générée depuis la page 1 et reliée.' })
    } catch (err) {
      setStatus({
        kind: 'error',
        message: `Vignette non générée : ${err instanceof Error ? err.message : 'erreur inconnue'}. Le PDF est peut-être protégé ou endommagé. L’enregistrement n’est pas bloqué : le site affichera une couverture décorative.`,
      })
    }
  }, [fileUrl, id, publicFilename, setValue])

  useEffect(() => {
    if (autoTried.current || thumbnail || !id || !fileUrl || !publicFilename) return
    autoTried.current = true
    void generate()
  }, [fileUrl, generate, id, publicFilename, thumbnail])

  if (!id) return null
  const color =
    status.kind === 'error'
      ? 'var(--theme-error-500)'
      : status.kind === 'done'
        ? 'var(--theme-success-500)'
        : 'var(--theme-elevation-600)'

  return (
    <div className="field-type" style={{ marginBottom: 24 }}>
      <button
        type="button"
        className="btn btn--style-secondary btn--size-small"
        onClick={() => void generate()}
        disabled={status.kind === 'working' || !fileUrl || !publicFilename}
        style={{ margin: 0 }}
      >
        Générer la vignette depuis la page 1
      </button>
      <p aria-live="polite" style={{ margin: '6px 0 0', fontSize: 13, color }}>
        {status.message ?? ''}
      </p>
    </div>
  )
}
