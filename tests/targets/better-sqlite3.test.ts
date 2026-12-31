import { expect, it } from 'vitest'
import { createBetterSqlite3Driver } from '../drivers/better-sqlite3'
import { runAllTests } from '../runner'
import { testTarget } from '../target-suite'

testTarget({
  name: 'better-sqlite3',
  createDriver: createBetterSqlite3Driver,
  expected: {
    prepared_statements: true,
    type_array: false,
    type_uuid: false,
    type_bigint: true,
  },
})

it('aborts on a dirty FTS schema and preserves the existing table', async () => {
  const driver = createBetterSqlite3Driver()
  try {
    await driver.exec('CREATE TABLE _test_fts (content TEXT)')
    await driver.exec('INSERT INTO _test_fts VALUES (\'existing data\')')
    await expect(runAllTests(driver)).rejects.toThrow('Infrastructure error in FTS_basic')
    expect(await driver.query('SELECT content FROM _test_fts')).toEqual({ rows: [{ content: 'existing data' }] })
  }
  finally {
    await driver.close()
  }
})
