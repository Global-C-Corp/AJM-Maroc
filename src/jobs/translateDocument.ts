import type { CollectionSlug, TaskConfig } from 'payload'

import { sourceLocale, targetLocales, type TargetLocale } from '@/lib/i18n/config'
import {
  getPath,
  isTranslatableCollection,
  setPath,
  translatableFields,
} from '@/lib/translation/fields'
import { isLexicalState, prepareLexical } from '@/lib/translation/lexical'
import {
  buildTranslateInput,
  getTranslationProvider,
  TranslationNotConfiguredError,
} from '@/lib/translation/provider'
import { TRANSLATION_TASK } from '@/hooks/translation'

type Input = { collection: string; docId: string; hash: string }
type TranslationsGroup = Record<string, Record<string, unknown> | undefined>

/**
 * Job asynchrone : traduit le contenu FR d’un document vers EN / AR / HE et écrit
 * les champs localisés du MÊME document (pas de duplication par langue).
 * Toutes les écritures passent `context.skipTranslation` → pas de relance (anti-boucle).
 */
export const translateDocumentTask: TaskConfig<{ input: Input; output: { result: string } }> = {
  slug: TRANSLATION_TASK,
  label: 'Traduction automatique FR → EN / AR / HE',
  retries: 2,
  inputSchema: [
    { name: 'collection', type: 'text', required: true },
    { name: 'docId', type: 'text', required: true },
    { name: 'hash', type: 'text', required: true },
  ],
  outputSchema: [{ name: 'result', type: 'text', required: true }],
  handler: async ({ input, req }) => {
    const { payload } = req
    const provider = getTranslationProvider()
    if (!provider) throw new TranslationNotConfiguredError()
    if (!isTranslatableCollection(input.collection)) {
      return { output: { result: `collection non traduisible : ${input.collection}` } }
    }
    const collection = input.collection as CollectionSlug & typeof input.collection
    const fields = translatableFields[input.collection]

    const load = () =>
      payload.findByID({
        collection,
        id: input.docId,
        locale: sourceLocale,
        fallbackLocale: false,
        depth: 0,
        overrideAccess: true,
        disableErrors: true,
      }) as Promise<Record<string, unknown> | null>

    const source = await load()
    if (!source) return { output: { result: 'document supprimé' } }
    if (source.translationSourceHash !== input.hash)
      return { output: { result: 'obsolète (nouvelle version FR)' } }

    const writeStatus = async (target: TargetLocale, patch: Record<string, unknown>) => {
      const fresh = await load()
      const translations = { ...((fresh?.translations as TranslationsGroup) ?? {}) }
      translations[target] = { ...(translations[target] ?? {}), ...patch }
      await payload.update({
        collection,
        id: input.docId,
        data: { translations } as never,
        depth: 0,
        overrideAccess: true,
        context: { skipTranslation: true, skipRevalidate: true },
      })
    }

    const done: string[] = []
    for (const target of targetLocales) {
      await writeStatus(target, { status: 'translating', error: null })
      try {
        // 1. Segments : champs simples + documents rich text (structure préservée).
        const segments: string[] = []
        const plan: Array<
          | { path: string; kind: 'plain'; index: number }
          | {
              path: string
              kind: 'richText'
              start: number
              count: number
              build: (t: string[]) => unknown
            }
          | { path: string; kind: 'empty' }
        > = []
        for (const field of fields) {
          const value = getPath(source, field.path)
          if (field.kind === 'plain' && typeof value === 'string' && value.trim()) {
            plan.push({ path: field.path, kind: 'plain', index: segments.length })
            segments.push(value)
          } else if (field.kind === 'richText' && isLexicalState(value)) {
            const prepared = prepareLexical(value)
            plan.push({
              path: field.path,
              kind: 'richText',
              start: segments.length,
              count: prepared.segments.length,
              build: prepared.build,
            })
            segments.push(...prepared.segments)
          } else {
            plan.push({ path: field.path, kind: 'empty' })
          }
        }

        // 2. Traduction (un seul appel par locale).
        const translated = segments.length
          ? await provider.translate(buildTranslateInput(segments, target))
          : []
        if (translated.length !== segments.length) {
          throw new Error(
            `Réponse du fournisseur incomplète (${translated.length}/${segments.length})`,
          )
        }

        // 3. Le FR a-t-il changé pendant la traduction ? Si oui, on abandonne.
        const fresh = await load()
        if (!fresh || fresh.translationSourceHash !== input.hash) {
          return { output: { result: 'obsolète pendant la traduction' } }
        }

        // 4. Écriture des champs localisés de la locale cible + statut.
        const data: Record<string, unknown> = {}
        for (const step of plan) {
          if (step.kind === 'plain') setPath(data, step.path, translated[step.index])
          else if (step.kind === 'richText')
            setPath(
              data,
              step.path,
              step.build(translated.slice(step.start, step.start + step.count)),
            )
          else setPath(data, step.path, null)
        }
        const translations = { ...((fresh.translations as TranslationsGroup) ?? {}) }
        translations[target] = {
          status: 'up-to-date',
          translatedAt: new Date().toISOString(),
          manual: false,
          error: null,
        }
        // Les groupes (seo, openGraph…) contiennent aussi des champs non localisés : on les conserve.
        for (const key of Object.keys(data)) {
          const existing = fresh[key]
          if (
            existing &&
            typeof existing === 'object' &&
            !Array.isArray(existing) &&
            !isLexicalState(existing)
          ) {
            data[key] = { ...(existing as object), ...(data[key] as object) }
          }
        }
        await payload.update({
          collection,
          id: input.docId,
          locale: target,
          data: { ...data, translations } as never,
          depth: 0,
          overrideAccess: true,
          context: { skipTranslation: true },
        })
        done.push(target)
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        payload.logger.error(
          `[translation] ${input.collection}/${input.docId} → ${target} : ${message}`,
        )
        await writeStatus(target, { status: 'error', error: message.slice(0, 500) })
      }
    }
    return {
      output: { result: done.length ? `traduit : ${done.join(', ')}` : 'aucune locale traduite' },
    }
  },
}
