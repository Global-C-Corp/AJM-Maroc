import * as migration_20261209_035203_initial from './20261209_035203_initial'
import * as migration_20261210_021216_redesign_project_short_name_partner_category from './20261210_021216_redesign_project_short_name_partner_category'
import * as migration_20261210_145000_add_media_blob_objectkey from './20261210_145000_add_media_blob_objectkey'
import * as migration_20261211_192247_seo_project_pages from './20261211_192247_seo_project_pages'
import * as migration_20261211_193534_rename_project_slugs from './20261211_193534_rename_project_slugs'
import * as migration_20261213_003243_project_image from './20261213_003243_project_image'
import * as migration_20261213_022539_milestone_date_precision from './20261213_022539_milestone_date_precision'
import * as migration_20261213_175153_documents_pdf from './20261213_175153_documents_pdf'
import * as migration_20261214_124720_documents_pdf_file_nullable from './20261214_124720_documents_pdf_file_nullable'
import * as migration_20261214_131417_documents_pdf_generated_thumbnail from './20261214_131417_documents_pdf_generated_thumbnail'
import * as migration_20261216_010000_institutional_home_copy from './20261216_010000_institutional_home_copy'
import * as migration_20261221_173622_localize_display_texts from './20261221_173622_localize_display_texts'
import * as migration_20261221_180000_ar_he_editorial_translations from './20261221_180000_ar_he_editorial_translations'

export const migrations = [
  {
    up: migration_20261209_035203_initial.up,
    down: migration_20261209_035203_initial.down,
    name: '20261209_035203_initial',
  },
  {
    up: migration_20261210_021216_redesign_project_short_name_partner_category.up,
    down: migration_20261210_021216_redesign_project_short_name_partner_category.down,
    name: '20261210_021216_redesign_project_short_name_partner_category',
  },
  {
    up: migration_20261210_145000_add_media_blob_objectkey.up,
    down: migration_20261210_145000_add_media_blob_objectkey.down,
    name: '20261210_145000_add_media_blob_objectkey',
  },
  {
    up: migration_20261211_192247_seo_project_pages.up,
    down: migration_20261211_192247_seo_project_pages.down,
    name: '20261211_192247_seo_project_pages',
  },
  {
    up: migration_20261211_193534_rename_project_slugs.up,
    down: migration_20261211_193534_rename_project_slugs.down,
    name: '20261211_193534_rename_project_slugs',
  },
  {
    up: migration_20261213_003243_project_image.up,
    down: migration_20261213_003243_project_image.down,
    name: '20261213_003243_project_image',
  },
  {
    up: migration_20261213_022539_milestone_date_precision.up,
    down: migration_20261213_022539_milestone_date_precision.down,
    name: '20261213_022539_milestone_date_precision',
  },
  {
    up: migration_20261213_175153_documents_pdf.up,
    down: migration_20261213_175153_documents_pdf.down,
    name: '20261213_175153_documents_pdf',
  },
  {
    up: migration_20261214_124720_documents_pdf_file_nullable.up,
    down: migration_20261214_124720_documents_pdf_file_nullable.down,
    name: '20261214_124720_documents_pdf_file_nullable',
  },
  {
    up: migration_20261214_131417_documents_pdf_generated_thumbnail.up,
    down: migration_20261214_131417_documents_pdf_generated_thumbnail.down,
    name: '20261214_131417_documents_pdf_generated_thumbnail',
  },
  {
    up: migration_20261216_010000_institutional_home_copy.up,
    down: migration_20261216_010000_institutional_home_copy.down,
    name: '20261216_010000_institutional_home_copy',
  },
  {
    up: migration_20261221_173622_localize_display_texts.up,
    down: migration_20261221_173622_localize_display_texts.down,
    name: '20261221_173622_localize_display_texts',
  },
  {
    up: migration_20261221_180000_ar_he_editorial_translations.up,
    down: migration_20261221_180000_ar_he_editorial_translations.down,
    name: '20261221_180000_ar_he_editorial_translations',
  },
]
