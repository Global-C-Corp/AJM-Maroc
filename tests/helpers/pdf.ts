/**
 * PDF de test générés en code (jamais versionnés, jamais en base de production).
 * `targetBytes` : remplissage par une pièce jointe aléatoire (incompressible) pour atteindre
 * une taille donnée (ex. 6 Mo, au-delà de la limite de 4,5 Mo des réponses non diffusées).
 */
import { randomBytes } from 'node:crypto'

import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

export async function makeTestPdf({
  title = 'Document de test',
  targetBytes = 0,
}: { title?: string; targetBytes?: number } = {}): Promise<Buffer> {
  const pdf = await PDFDocument.create()
  pdf.setTitle(title)
  pdf.setLanguage('fr-FR')
  const page = pdf.addPage([595, 842])
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  page.drawRectangle({ x: 0, y: 700, width: 595, height: 142, color: rgb(0.06, 0.22, 0.75) })
  page.drawText('FIXTURE DE TEST', { x: 48, y: 640, size: 28, font, color: rgb(0.07, 0.13, 0.35) })
  page.drawText(title, { x: 48, y: 600, size: 14, font })

  let bytes = Buffer.from(await pdf.save())
  if (targetBytes > bytes.length) {
    await pdf.attach(randomBytes(targetBytes - bytes.length), 'remplissage.bin', {
      mimeType: 'application/octet-stream',
    })
    bytes = Buffer.from(await pdf.save({ useObjectStreams: false }))
  }
  return bytes
}
