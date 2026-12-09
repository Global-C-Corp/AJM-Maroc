/**
 * Adaptateur de fournisseur de traduction.
 *
 * TODO(AJM): provider / modèle de traduction IA. Aucun fournisseur réel n’est
 * implémenté tant que le choix n’est pas validé. Pour en ajouter un :
 *   1. implémenter `TranslationProvider` dans ce dossier ;
 *   2. l’enregistrer dans `providers` ci-dessous ;
 *   3. définir `TRANSLATION_PROVIDER=<nom>` et ses clés dans les variables d’environnement.
 *
 * Le fournisseur `pseudo` (développement / tests) ne traduit pas : il marque le texte
 * pour vérifier la chaîne complète (job, statuts, écriture localisée, anti-boucle).
 */
import type { Locale, TargetLocale } from '@/lib/i18n/config'

import { type GlossaryEntry, glossary, translationPrinciples } from './glossary'

export type TranslateInput = {
  /** Segments à traduire. Les balises `<x id="n">…</x>` doivent être conservées. */
  segments: string[]
  source: Locale
  target: TargetLocale
  glossary: GlossaryEntry[]
  principles: readonly string[]
}

export interface TranslationProvider {
  readonly name: string
  translate(input: TranslateInput): Promise<string[]>
}

const pseudoProvider: TranslationProvider = {
  name: 'pseudo',
  async translate({ segments, target }) {
    // Préserve les balises et préfixe chaque nœud texte : « [EN] Bonjour ».
    return segments.map((segment) =>
      segment.includes('<x ')
        ? segment.replace(/(<x id="\d+">)([^<]*)(<\/x>)/g, (_m, open, text: string, close) =>
            text.trim()
              ? `${open}[${target.toUpperCase()}] ${text}${close}`
              : `${open}${text}${close}`,
          )
        : segment.trim()
          ? `[${target.toUpperCase()}] ${segment}`
          : segment,
    )
  },
}

const providers: Record<string, TranslationProvider> = {
  pseudo: pseudoProvider,
}

export class TranslationNotConfiguredError extends Error {
  constructor() {
    super(
      'Aucun fournisseur de traduction n’est configuré (TRANSLATION_PROVIDER). TODO(AJM): choisir le fournisseur.',
    )
    this.name = 'TranslationNotConfiguredError'
  }
}

export function getTranslationProvider(): TranslationProvider | null {
  const name = process.env.TRANSLATION_PROVIDER?.trim()
  if (!name) return null
  const provider = providers[name]
  if (!provider) return null
  if (provider.name === 'pseudo') {
    // Le pseudo-fournisseur ne doit jamais publier de faux contenus en production.
    // Toléré sur un build de production hors prod (preview Vercel) avec ALLOW_PSEUDO_TRANSLATION.
    if (process.env.VERCEL_ENV === 'production') return null
    if (process.env.NODE_ENV === 'production' && !process.env.ALLOW_PSEUDO_TRANSLATION) return null
  }
  return provider
}

export function isTranslationConfigured(): boolean {
  return getTranslationProvider() !== null
}

export function buildTranslateInput(segments: string[], target: TargetLocale): TranslateInput {
  return { segments, source: 'fr', target, glossary, principles: translationPrinciples }
}
