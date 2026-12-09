import * as migration_20261209_035203_initial from './20261209_035203_initial'

export const migrations = [
  {
    up: migration_20261209_035203_initial.up,
    down: migration_20261209_035203_initial.down,
    name: '20261209_035203_initial',
  },
]
