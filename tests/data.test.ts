import type { CapabilityCategory, CompatibilityData, CompatibilityDataV2, Dialect, TargetId } from '../packages/data/src/types'
import { describe, expect, it } from 'vitest'
import {
  db0Capabilities,
  db0DialectCapabilities,
  getDb0Capabilities,
} from '../packages/data/src/db0'
import {
  capabilities,
  compatData,
  getCapabilitiesByCategory,
  getCoverageV2,
  getResult,
  getResultV2,
  getTargetsByDialect,
  getTargetsByDialectV2,
  isSupported,
  isSupportedV2,
  sqlCategories,
  targets,
} from '../packages/data/src/index'
import { capabilities as suiteCapabilities } from './capabilities'
import { normalizeD1Error } from './types'

function makeTargetSupport(overrides: Partial<Record<TargetId, { supported: boolean, notes?: string, error?: string }>> = {}) {
  const support = {} as Record<TargetId, { supported: boolean, notes?: string, error?: string }>
  for (const target of targets) {
    support[target.id] = overrides[target.id] ?? { supported: false }
  }
  return support
}

function makeFixtureDataV2(): CompatibilityDataV2 {
  const targetMeta = {} as CompatibilityDataV2['__meta']['targets']
  for (const target of targets) {
    targetMeta[target.id] = {
      driver: target.driver,
      version: '1.0.0',
      dialect: target.dialect,
      generatedAt: '2026-01-01T00:00:00.000Z',
    }
  }

  return {
    __meta: {
      version: '2.0.0',
      generatedAt: '2026-01-01T00:00:00.000Z',
      targets: targetMeta,
    },
    sql: {
      transactions: {
        BEGIN: {
          description: 'Explicit transaction start',
          support: makeTargetSupport({
            'better-sqlite3': { supported: true },
            'postgresql': { supported: true, notes: 'standard' },
            'hyperdrive-postgresql': { supported: true },
            'hyperdrive-mysql': { supported: false, error: 'disabled' },
          }),
        },
        batch_atomicity: {
          description: 'Atomic batch execution',
          support: makeTargetSupport({
            'better-sqlite3': { supported: true },
            'hyperdrive-postgresql': { supported: false },
            'hyperdrive-mysql': { supported: true },
          }),
        },
      },
      types: {
        type_boolean: {
          description: 'Boolean type support',
          support: makeTargetSupport({
            'better-sqlite3': { supported: true },
            'postgresql': { supported: false },
          }),
        },
        type_json: {
          description: 'JSON column type',
          support: makeTargetSupport({
            'better-sqlite3': { supported: true },
            'hyperdrive-postgresql': { supported: true },
            'hyperdrive-mysql': { supported: false },
          }),
        },
        type_array: {
          description: 'Array column type',
          support: makeTargetSupport({
            'hyperdrive-postgresql': { supported: true },
          }),
        },
        type_date: {
          description: 'DATE type',
          support: makeTargetSupport({
            'hyperdrive-postgresql': { supported: true },
            'hyperdrive-mysql': { supported: true },
          }),
        },
        type_uuid: {
          description: 'UUID type',
          support: makeTargetSupport({
            'hyperdrive-postgresql': { supported: true },
          }),
        },
      },
      json: {},
      queries: {},
      fts: {},
      constraints: {},
      other: {},
    },
  }
}

describe('db-compat-data catalog and dataset invariants', () => {
  it('keeps compatData.__meta.targets aligned with declared targets metadata', () => {
    const declaredById = new Map(targets.map(t => [t.id, t]))
    const dataTargetIds = Object.keys(compatData.__meta.targets) as TargetId[]
    expect(dataTargetIds.length).toBeGreaterThan(0)

    for (const id of dataTargetIds) {
      const declared = declaredById.get(id)
      expect(declared, `target "${id}" in compatData.__meta.targets must exist in targets`).toBeDefined()
      expect(compatData.__meta.targets[id].dialect).toBe(declared?.dialect)
    }
  })

  it('keeps capabilities catalog, sqlCategories, data.json, and test suite aligned', () => {
    expect(Object.keys(compatData.sql).sort()).toEqual([...sqlCategories].sort())

    const declaredPairs = capabilities.map(c => `${c.category}:${c.id}`).sort()
    const suitePairs = suiteCapabilities.map(c => `${c.category}:${c.id}`).sort()
    expect(suitePairs).toEqual(declaredPairs)

    const dataTargetIds = Object.keys(compatData.__meta.targets) as TargetId[]
    const dataPairs: string[] = []
    for (const category of sqlCategories) {
      for (const [id, entry] of Object.entries(compatData.sql[category])) {
        dataPairs.push(`${category}:${id}`)
        for (const targetId of dataTargetIds) {
          expect(typeof entry.support[targetId]?.supported).toBe('boolean')
        }
      }
    }
    expect(dataPairs.sort()).toEqual(declaredPairs)
  })
})

describe('db-compat-data v1 and v2 query helpers', () => {
  it('filters declared targets by dialect and capabilities by category', () => {
    const dialects: Dialect[] = ['sqlite', 'postgresql', 'mysql']
    for (const dialect of dialects) {
      const matched = getTargetsByDialect(dialect)
      expect(matched.length).toBeGreaterThan(0)
      expect(matched.every(t => t.dialect === dialect)).toBe(true)
    }

    for (const category of sqlCategories) {
      const matched = getCapabilitiesByCategory(category)
      expect(matched.length).toBeGreaterThan(0)
      expect(matched.every(c => c.category === category)).toBe(true)
    }
  })

  it('looks up v1 compatibility results and falls back safely for missing keys', () => {
    const data = {
      'better-sqlite3': {
        BEGIN: { supported: true, notes: 'ok' },
        SAVEPOINT: { supported: false, error: 'unsupported' },
      },
    } as unknown as CompatibilityData

    expect(isSupported(data, 'better-sqlite3', 'BEGIN')).toBe(true)
    expect(isSupported(data, 'better-sqlite3', 'SAVEPOINT')).toBe(false)
    expect(isSupported(data, 'postgresql', 'BEGIN')).toBe(false)

    expect(getResult(data, 'better-sqlite3', 'BEGIN')).toEqual({ supported: true, notes: 'ok' })
    expect(getResult(data, 'postgresql', 'BEGIN')).toBeUndefined()
  })

  it('looks up v2 compatibility results, dialects, and rounded coverage percentages', () => {
    const fixture = makeFixtureDataV2()

    expect(isSupportedV2(fixture, 'postgresql', 'transactions', 'BEGIN')).toBe(true)
    expect(isSupportedV2(fixture, 'hyperdrive-mysql', 'transactions', 'BEGIN')).toBe(false)
    expect(isSupportedV2(fixture, 'postgresql', 'missing-category', 'BEGIN')).toBe(false)
    expect(isSupportedV2(fixture, 'postgresql', 'transactions', 'UNKNOWN')).toBe(false)

    expect(getResultV2(fixture, 'postgresql', 'transactions', 'BEGIN')).toEqual({
      supported: true,
      notes: 'standard',
    })
    expect(getResultV2(fixture, 'postgresql', 'transactions', 'UNKNOWN')).toBeUndefined()

    expect(getTargetsByDialectV2(fixture, 'postgresql')).toEqual(
      getTargetsByDialect('postgresql').map(t => t.id),
    )

    // better-sqlite3 supports 4 of 7 fixture capabilities -> Math.round(4 / 7 * 100) = 57
    expect(getCoverageV2(fixture, 'better-sqlite3')).toEqual({
      supported: 4,
      total: 7,
      percentage: 57,
    })

    // Empty sql table returns 0% instead of NaN
    const emptySql = {
      ...fixture,
      sql: {} as Record<CapabilityCategory, Record<string, never>>,
    }
    expect(getCoverageV2(emptySql, 'better-sqlite3')).toEqual({
      supported: 0,
      total: 0,
      percentage: 0,
    })
  })
})

describe('db-compat-data/db0 capabilities', () => {
  it('maps db0 hyperdrive connector aliases and derives supportsBooleans from dialect', () => {
    const fixture = makeFixtureDataV2()

    // SQLite reports supportsBooleans=false even when type_boolean is supported
    expect(getDb0Capabilities(fixture, 'better-sqlite3')).toEqual({
      supportsJSON: true,
      supportsBooleans: false,
      supportsArrays: false,
      supportsDates: false,
      supportsUUIDs: false,
      supportsTransactions: true,
      supportsBatch: true,
    })

    // Non-SQLite dialects report supportsBooleans=true and hyperdrive aliases resolve cleanly
    expect(getDb0Capabilities(fixture, 'cloudflare-hyperdrive-postgresql')).toEqual({
      supportsJSON: true,
      supportsBooleans: true,
      supportsArrays: true,
      supportsDates: true,
      supportsUUIDs: true,
      supportsTransactions: true,
      supportsBatch: false,
    })

    expect(getDb0Capabilities(fixture, 'cloudflare-hyperdrive-mysql')).toEqual({
      supportsJSON: false,
      supportsBooleans: true,
      supportsArrays: false,
      supportsDates: true,
      supportsUUIDs: false,
      supportsTransactions: false,
      supportsBatch: true,
    })
  })

  it('precomputes db0Capabilities for every generated target and dialect', () => {
    const dataTargetIds = Object.keys(compatData.__meta.targets) as TargetId[]
    expect(Object.keys(db0Capabilities).sort()).toEqual([...dataTargetIds].sort())

    for (const targetId of dataTargetIds) {
      expect(db0Capabilities[targetId]).toEqual(getDb0Capabilities(compatData, targetId))
    }

    expect(db0DialectCapabilities.sqlite).toEqual(getDb0Capabilities(compatData, 'better-sqlite3'))
    expect(db0DialectCapabilities.postgresql).toEqual(getDb0Capabilities(compatData, 'postgresql'))
    expect(db0DialectCapabilities.mysql).toEqual(getDb0Capabilities(compatData, 'mysql2'))
  })
})

describe('normalizeD1Error', () => {
  it('normalizes the D1 transaction duration error and preserves other errors', () => {
    expect(
      normalizeD1Error(new Error('TypeError: Cannot read properties of undefined (reading \'duration\')')),
    ).toEqual({
      error: 'D1 does not support transactions',
      notes: 'Use batch() for atomic operations',
    })

    expect(normalizeD1Error(new Error('SQLITE_ERROR: near "SELECT"'))).toEqual({
      error: 'SQLITE_ERROR: near "SELECT"',
    })
  })
})
