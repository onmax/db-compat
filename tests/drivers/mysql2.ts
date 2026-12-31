import type { TestDriver } from './types'
import mysql from 'mysql2/promise'

export async function createMysql2Driver(uri: string): Promise<TestDriver> {
  const connection = await mysql.createConnection(uri)
  return {
    dialect: 'mysql',
    async exec(sql) { await connection.query(sql) },
    query: async (sql, params = []) => {
      const [rows] = await connection.execute(sql, params)
      return { rows: rows as Record<string, unknown>[] }
    },
    async close() { await connection.end() },
  }
}
