import type { TestDriver } from './types'
import pg from 'pg'

export async function createPgDriver(connectionString: string): Promise<TestDriver> {
  const client = new pg.Client({ connectionString })
  await client.connect()
  return {
    dialect: 'postgresql',
    async exec(sql) { await client.query(sql) },
    async query(sql, params = []) {
      const result = await client.query(sql, params)
      return { rows: result.rows }
    },
    async close() { await client.end() },
  }
}
