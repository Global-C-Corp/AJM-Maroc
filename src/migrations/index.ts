import * as migration_20261209_035203_initial from './20261209_035203_initial'
import * as migration_20261210_021216_redesign_project_short_name_partner_category from './20261210_021216_redesign_project_short_name_partner_category'
import * as migration_20261210_145000_add_media_blob_objectkey from './20261210_145000_add_media_blob_objectkey'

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
]
