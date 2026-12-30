import { expect, it } from 'vitest'
import { capabilities } from '../capabilities'
import { createNodeSqliteDriver } from '../drivers/node-sqlite'
import { testTarget } from '../target-suite'

const nodeMajor = typeof process.versions.node === 'string' ? Number.parseInt(process.versions.node.split('.')[0]) : 0

testTarget({
  name: 'node-sqlite',
  createDriver: createNodeSqliteDriver,
  skipReason: nodeMajor < 22 ? 'Node.js 22+ required for node:sqlite' : undefined,
})

it.skipIf(nodeMajor < 22).each([
  ['BEGIN', 'SELECT 1'],
  ['COMMIT', 'INSERT INTO _test_commit'],
  ['ROLLBACK', 'INSERT INTO _test_rollback'],
  ['SAVEPOINT', 'SAVEPOINT sp1'],
  ['FTS_basic', 'CREATE VIRTUAL TABLE'],
  ['FTS_ranking', 'CREATE VIRTUAL TABLE'],
])('isolates a failed %s probe', async (id, statement) => {
  const driver = await createNodeSqliteDriver()
  const probe = capabilities.find(cap => cap.id === id)!
  try {
    const result = await probe.test({
      ...driver,
      async exec(sql) {
        await driver.exec(sql)
        if (sql.startsWith(statement))
          throw new Error('injected failure')
      },
    })
    expect(result).toMatchObject({ supported: false, error: expect.stringContaining('injected failure') })
    await driver.exec('BEGIN')
    await driver.exec('ROLLBACK')
    expect((await driver.query('SELECT name FROM sqlite_schema')).rows).toEqual([])
    expect(await probe.test(driver)).toMatchObject({ supported: true })
  }
  finally {
    await driver.close()
  }
})

it.skipIf(nodeMajor < 22)('leaves an existing transaction open when BEGIN fails', async () => {
  const driver = await createNodeSqliteDriver()
  try {
    await driver.exec('BEGIN')
    const result = await capabilities.find(cap => cap.id === 'SAVEPOINT')!.test(driver)
    expect(result.supported).toBe(false)
    await driver.exec('ROLLBACK')
  }
  finally {
    await driver.close()
  }
})

it.skipIf(nodeMajor < 22).each([
  ['FTS_basic', '_test_fts'],
  ['FTS_ranking', '_test_fts_rank'],
])('preserves an existing table when checking %s', async (id, table) => {
  const driver = await createNodeSqliteDriver()
  try {
    await driver.exec(`CREATE TABLE ${table} (content TEXT)`)
    await driver.exec(`INSERT INTO ${table} VALUES ('sentinel')`)
    const result = await capabilities.find(cap => cap.id === id)!.test(driver)
    expect((await driver.query(`SELECT * FROM ${table}`)).rows).toEqual([{ content: 'sentinel' }])
    expect(result.supported).toBe(true)
  }
  finally {
    await driver.close()
  }
})
