import {
  BlockquoteFeature,
  BlocksFeature,
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  UploadFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { richContentBlocks } from '@/blocks'

/**
 * Éditeur structuré (pas un page builder). Nœuds autorisés (05_PAYLOAD_CMS.md) :
 * paragraphe, H2, H3, listes ordonnées / non ordonnées, lien, image, galerie,
 * citation, vidéo, embed. Gras / italique pour la mise en forme du texte.
 */
export const richContentEditor = lexicalEditor({
  features: () => [
    ParagraphFeature(),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
    BoldFeature(),
    ItalicFeature(),
    UnorderedListFeature(),
    OrderedListFeature(),
    LinkFeature({ enabledCollections: ['posts'] }),
    BlockquoteFeature(),
    UploadFeature({ collections: { media: { fields: [] } } }),
    BlocksFeature({ blocks: richContentBlocks }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
})
