import { serializeJsonLd } from '@/lib/seo/jsonld'

/** Données structurées JSON-LD, rendues côté serveur (`<` échappé, voir `serializeJsonLd`). */
export function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Array<Record<string, unknown>> | null
}) {
  if (!data) return null
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  )
}
