import type { TestDriver } from './types'

interface D1PreparedStatement {
  bind: (...params: unknown[]) => D1PreparedStatement
  run: () => Promise<unknown>
  all: <T>() => Promise<{ results: T[] }>
}

export interface D1Database {
  batch: (sql: D1PreparedStatement[]) => Promise<unknown>
  prepare: (sql: string) => D1PreparedStatement
}

export function createD1Driver(d1: D1Database): TestDriver {
  return {
    dialect: 'sqlite',
    async exec(sql) { await d1.prepare(sql).run() },
    async batch(statements) { await d1.batch(statements.map(sql => d1.prepare(sql))) },
    query: async (sql, params = []) => {
      const result = await d1.prepare(sql).bind(...params).all<Record<string, unknown>>()
      return { rows: result.results }
    },
    async close() {},
  }
}
