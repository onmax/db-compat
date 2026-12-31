import mysql from 'mysql2/promise'
import { expect, it } from 'vitest'
import { capability as preparedStatements } from '../capabilities/other/prepared_statements'
import { createMysql2Driver } from '../drivers/mysql2'
import { testTarget } from '../target-suite'

testTarget({
  name: 'mysql2',
  createDriver: () => createMysql2Driver(process.env.MYSQL_URL!),
  skipReason: process.env.MYSQL_URL ? undefined : 'MYSQL_URL not set',
  expected: {
    BEGIN: true,
    COMMIT: true,
    ROLLBACK: true,
    SAVEPOINT: true,
    batch_atomicity: false,
    foreign_keys: true,
    prepared_statements: true,
    type_boolean: false,
  },
})

it.skipIf(!process.env.MYSQL_URL)('rejects client-side placeholder substitution as a prepared statement', async () => {
  const connection = await mysql.createConnection(process.env.MYSQL_URL!)
  try {
    const result = await preparedStatements.test({
      dialect: 'mysql',
      async exec(sql) { await connection.query(sql) },
      async query(sql, params) {
        const [rows] = await connection.query(sql, params)
        return { rows: rows as Record<string, unknown>[] }
      },
      close: () => connection.end(),
    })
    expect(result).toMatchObject({ supported: false })
  }
  finally {
    await connection.end()
  }
})
