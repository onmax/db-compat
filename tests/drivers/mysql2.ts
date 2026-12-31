import type { TestDriver } from './types'
import mysql from 'mysql2/promise'

export async function createMysql2Driver(uri: string): Promise<TestDriver> {
  const connection = await mysql.createConnection({ uri, multipleStatements: true })
  return {
    dialect: 'mysql',
    async exec(sql) { await connection.query(sql) },
    query: async (sql, params = []) => {
      const [rows] = params.length
        ? await connection.execute(sql, params)
        : await connection.query(sql)
      return { rows: rows as Record<string, unknown>[] }
    },
    async close() { await connection.end() },
  }
}
