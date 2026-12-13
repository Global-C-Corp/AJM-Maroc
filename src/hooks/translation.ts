import { after } from 'next/server'
import type { CollectionAfterChangeHook, CollectionBeforeChangeHook } from 'payload'

import { isTargetLocale, sourceLocale, targetLocales } from '@/lib/i18n/config'
import {
  getPath,
  isTranslatableCollection,
  translatableFields,
  translatableValue,
} from '@/lib/translation/fields'
import { sourceHash } from '@/lib/translation/hash'
import { isTranslationConfigured } from '@/lib/translation/provider'

export const TRANSLATION_QUEUE = 'translation'
export const TRANSLATION_TASK = 'translateDocument'

type TranslationsGroup = Record<
  string,
  {
    status?: string | null
    translatedAt?: string | null
    manual?: boolean | null
    error?: string | null
    reviewedAt?: string | null
  }
>

/** Valeur d’un champ dans les données entrantes, sinon dans le document existant. */
function merged(data: unknown, original: unknown, path: string): unknown {
  const incoming = getPath(data, path)
  return incoming === undefined ? getPath(original, path) : incoming
}

/**
 * - Sauvegarde FR : si le contenu source change, les traductions existantes passent
 *   « obsolètes » et un job asynchrone est demandé (le save n’attend pas la traduction).
 * - Sauvegarde humaine dans une autre locale : traduction marquée « à jour / manuelle ».
 * - Écriture par le job (`context.skipTranslation`) : aucun effet → pas de boucle.
 */
export const translationBeforeChange: CollectionBeforeChangeHook = ({
  data,
  originalDoc,
  req,
  context,
  collection,
}) => {
  if (context.skipTranslation || !isTranslatableCollection(collection.slug)) return data
  const slug = collection.slug
  const locale = req.locale ?? sourceLocale
  const previous: TranslationsGroup = {
    ...((originalDoc?.translations as TranslationsGroup | undefined) ?? {}),
  }

  if (locale === sourceLocale) {
    const current: Record<string, unknown> = {}
    for (const field of translatableFields[slug]) {
      const value = translatableValue(field, merged(data, originalDoc, field.path))
      const keys = field.path.split('.')
      let cursor = current
      keys.slice(0, -1).forEach((k) => (cursor = (cursor[k] ??= {}) as Record<string, unknown>))
      cursor[keys[keys.length - 1]] = value
    }
    const hash = sourceHash(slug, current)
    const changed = hash !== originalDoc?.translationSourceHash
    if (!changed && !data.requestTranslation) {
      data.requestTranslation = false
      return data
    }
    const configured = isTranslationConfigured()
    const incoming = (data.translations as TranslationsGroup | undefined) ?? {}
    const next: TranslationsGroup = {}
    for (const target of targetLocales) {
      const prev = { ...(previous[target] ?? {}), ...(incoming[target] ?? {}) }
      next[target] = {
        ...prev,
        status: prev.translatedAt ? 'outdated' : configured ? 'translating' : 'error',
        error: configured
          ? null
          : 'Aucun fournisseur de traduction configuré (TRANSLATION_PROVIDER) — TODO(AJM).',
      }
    }
    data.translationSourceHash = hash
    data.translationSourceUpdatedAt = new Date().toISOString()
    data.translations = next
    data.requestTranslation = false
    if (configured) context.queueTranslation = { hash }
    return data
  }

  if (isTargetLocale(locale)) {
    const editedByHuman = translatableFields[slug].some(
      (f) =>
        getPath(data, f.path) !== undefined &&
        JSON.stringify(translatableValue(f, getPath(data, f.path))) !==
          JSON.stringify(translatableValue(f, getPath(originalDoc, f.path))),
    )
    if (editedByHuman) {
      const incoming = (data.translations as TranslationsGroup | undefined) ?? {}
      data.translations = {
        ...previous,
        [locale]: {
          ...(previous[locale] ?? {}),
          ...(incoming[locale] ?? {}),
          status: 'up-to-date',
          translatedAt: new Date().toISOString(),
          manual: true,
          error: null,
        },
      }
    }
  }
  data.requestTranslation = false
  return data
}

export const translationAfterChange: CollectionAfterChangeHook = async ({
  doc,
  req,
  context,
  collection,
}) => {
  const queued = context.queueTranslation as { hash: string } | undefined
  if (!queued || context.skipTranslation) return doc

  await req.payload.jobs.queue({
    task: TRANSLATION_TASK,
    queue: TRANSLATION_QUEUE,
    input: { collection: collection.slug, docId: String(doc.id), hash: queued.hash },
    req,
  })

  // Traitement juste après la réponse HTTP (hors cycle de sauvegarde).
  // Le cron `/api/payload-jobs/run` reste le filet de sécurité (vercel.json).
  try {
    const payload = req.payload
    after(async () => {
      try {
        await payload.jobs.run({ queue: TRANSLATION_QUEUE, limit: 5 })
      } catch (error) {
        payload.logger.error({ err: error }, '[translation] exécution différée échouée')
      }
    })
  } catch {
    // Hors requête Next.js (seed, CLI) : le job sera exécuté par le cron / autoRun.
  }
  return doc
}
