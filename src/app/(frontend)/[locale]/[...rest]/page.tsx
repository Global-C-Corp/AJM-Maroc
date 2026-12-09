import { notFound } from 'next/navigation'

/** Toute URL non prévue (y compris `/en/actualites`, cf. proxy) → 404 localisée. */
export default function CatchAll() {
  notFound()
}
