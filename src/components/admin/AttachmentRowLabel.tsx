'use client'

import { useRowLabel } from '@payloadcms/ui'

import { documentTypeOptions } from '@/lib/documents/options'

type Row = { documentType?: string | null; title?: string | null }

/** Libellé d’une ligne du tableau « Documents » : « {Type} — {titre} ». */
export function AttachmentRowLabel() {
  const { data, rowNumber } = useRowLabel<Row>()
  const type = documentTypeOptions.find((o) => o.value === data?.documentType)?.label
  const title = data?.title?.trim()
  if (!title) return <span>{`Document ${(rowNumber ?? 0) + 1}`}</span>
  return <span>{type ? `${type} — ${title}` : title}</span>
}
