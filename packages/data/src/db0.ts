import type { CompatibilityDataV2, Dialect, TargetId } from './types'
import _compatData from '../data.json'

const compatData = _compatData as unknown as CompatibilityDataV2

export interface Db0Capabilities {
  readonly supportsJSON: boolean
  readonly supportsBooleans: boolean
  readonly supportsArrays: boolean
  readonly supportsDates: boolean
  readonly supportsUUIDs: boolean
  readonly supportsTransactions: boolean
  readonly supportsBatch: boolean
}

// Map db0 connector names to db-compat target IDs
const targetMapping: Record<string, TargetId> = {
  'cloudflare-hyperdrive-postgresql': 'hyperdrive-postgresql',
  'cloudflare-hyperdrive-mysql': 'hyperdrive-mysql',
}

export function getDb0Capabilities(data: CompatibilityDataV2, targetId: string): Db0Capabilities | undefined {
  const id = (targetMapping[targetId] || targetId) as TargetId
  const target = data.__meta.targets[id]
  if (!target)
    return undefined

  const { json, types } = data.sql
  const tx = data.sql.transactions

  return {
    supportsJSON: types.type_json.support[id]?.supported === true || json.JSON_EXTRACT.support[id]?.supported === true,
    supportsBooleans: types.type_boolean.support[id]?.supported ?? false,
    supportsArrays: types.type_array.support[id]?.supported ?? false,
    supportsDates: types.type_date.support[id]?.supported ?? false,
    supportsUUIDs: types.type_uuid.support[id]?.supported ?? false,
    supportsTransactions: tx.BEGIN.support[id]?.supported ?? false,
    supportsBatch: tx.batch_atomicity.support[id]?.supported ?? false,
  }
}

// Pre-computed capabilities for all targets
export const db0Capabilities: Partial<Record<TargetId, Db0Capabilities>> = Object.fromEntries(
  Object.keys(compatData.__meta.targets).map(id => [id, getDb0Capabilities(compatData, id)]),
)

// By dialect (for db0's dialectCapabilities)
export const db0DialectCapabilities: Record<Dialect, Db0Capabilities> = {
  sqlite: getDb0Capabilities(compatData, 'better-sqlite3')!,
  postgresql: getDb0Capabilities(compatData, 'postgresql')!,
  mysql: getDb0Capabilities(compatData, 'mysql2')!,
}
