import { expect, it } from 'vitest'
import { capability as ftsRanking } from '../capabilities/fts/FTS_ranking'
import { createBetterSqlite3Driver } from '../drivers/better-sqlite3'
import { testTarget } from '../target-suite'

testTarget({
  name: 'better-sqlite3',
  createDriver: createBetterSqlite3Driver,
  expected: {
    prepared_statements: true,
    RETURNING: true,
    FTS_ranking: true,
    type_array: false,
    type_bigint: false,
    type_boolean: false,
    type_date: false,
    type_decimal: false,
    type_json: false,
    type_timestamp: false,
    type_uuid: false,
  },
})

it('reports unsupported when FTS ranking returns no matching rows', async () => {
  const driver = createBetterSqlite3Driver()
  try {
    const result = await ftsRanking.test({
      ...driver,
      async query(sql, params) {
        const result = await driver.query(sql, params)
        return /\bbm25\s*\(/i.test(sql) ? { rows: [] } : result
      },
    })
    expect(result).toMatchObject({ supported: false })
  }
  finally {
    await driver.close()
  }
})
