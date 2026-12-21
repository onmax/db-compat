import type { Db0Capabilities } from './src/db0-core'
import type { CompatibilityDataV2, Dialect, TargetId } from './src/types'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'tsdown'

const db0DataPath = resolve(import.meta.dirname, 'src/db0-data.ts')
const dataJsonPath = resolve(import.meta.dirname, 'data.json')

function computeDb0(data: CompatibilityDataV2, id: TargetId): Db0Capabilities {
  const target = data.__meta.targets[id]
  const types = data.sql.types
  const tx = data.sql.transactions
  return {
    supportsJSON: types.type_json.support[id].supported,
    supportsBooleans: target.dialect !== 'sqlite',
    supportsArrays: types.type_array.support[id].supported,
    supportsDates: types.type_date.support[id].supported,
    supportsUUIDs: types.type_uuid.support[id].supported,
    supportsTransactions: tx.BEGIN.support[id].supported,
    supportsBatch: tx.batch_atomicity.support[id].supported,
  }
}

export default defineConfig({
  entry: ['src/index.ts', 'src/db0.ts'],
  format: 'esm',
  dts: true,
  clean: true,
  plugins: [
    {
      name: 'precompute-db0',
      load(id) {
        if (resolve(id) !== db0DataPath)
          return null
        const compatData = JSON.parse(readFileSync(dataJsonPath, 'utf8')) as CompatibilityDataV2
        const db0Capabilities: Record<string, Db0Capabilities> = Object.fromEntries(
          (Object.keys(compatData.__meta.targets) as TargetId[]).map(targetId => [targetId, computeDb0(compatData, targetId)]),
        )
        const db0DialectCapabilities: Record<Dialect, Db0Capabilities> = {
          sqlite: computeDb0(compatData, 'better-sqlite3'),
          postgresql: computeDb0(compatData, 'postgresql'),
          mysql: computeDb0(compatData, 'mysql2'),
        }
        return [
          `import type { Db0Capabilities } from './db0-core'`,
          `import type { Dialect } from './types'`,
          `export const db0Capabilities: Record<string, Db0Capabilities> = ${JSON.stringify(db0Capabilities)}`,
          `export const db0DialectCapabilities: Record<Dialect, Db0Capabilities> = ${JSON.stringify(db0DialectCapabilities)}`,
        ].join('\n')
      },
    },
  ],
})
