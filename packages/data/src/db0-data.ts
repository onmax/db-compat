import type { Db0Capabilities } from './db0-core'
import type { CompatibilityDataV2, Dialect } from './types'
import _compatData from '../data.json'
import { getDb0Capabilities } from './db0-core'

const compatData = _compatData as unknown as CompatibilityDataV2

// Pre-computed capabilities for all targets (inlined at build time by tsdown)
export const db0Capabilities: Record<string, Db0Capabilities> = Object.fromEntries(
  Object.keys(compatData.__meta.targets).map(id => [id, getDb0Capabilities(compatData, id)]),
)

// By dialect (for db0's dialectCapabilities)
export const db0DialectCapabilities: Record<Dialect, Db0Capabilities> = {
  sqlite: getDb0Capabilities(compatData, 'better-sqlite3'),
  postgresql: getDb0Capabilities(compatData, 'postgresql'),
  mysql: getDb0Capabilities(compatData, 'mysql2'),
}
