import type { CapabilityTest } from '../../types'
import { createFtsProbe } from './createFtsProbe'

export const capability: CapabilityTest = {
  id: 'FTS_ranking',
  category: 'fts',
  description: 'FTS ranking/scoring',
  async test(driver) {
    const { table, failed } = createFtsProbe(driver, '_test_fts_rank')
    const errors: string[] = []

    // Try SQLite FTS5 with bm25
    try {
      await driver.exec(`CREATE VIRTUAL TABLE ${table} USING fts5(content)`)
      await driver.exec(`INSERT INTO ${table} (content) VALUES ('hello world'), ('hello hello')`)
      const result = await driver.query(`SELECT *, bm25(${table}) as rank FROM ${table} WHERE ${table} MATCH 'hello' ORDER BY rank`)
      await driver.exec(`DROP TABLE ${table}`)
      return { supported: result.rows.length >= 2, notes: 'SQLite FTS5 bm25' }
    }
    catch (e) {
      errors.push(await failed('bm25', e))
    }

    // Try PostgreSQL ts_rank
    try {
      await driver.exec(`CREATE TABLE ${table} (content TEXT)`)
      await driver.exec(`INSERT INTO ${table} (content) VALUES ('hello world'), ('hello hello')`)
      const result = await driver.query(`SELECT *, ts_rank(to_tsvector('english', content), to_tsquery('hello')) as rank FROM ${table} WHERE to_tsvector('english', content) @@ to_tsquery('hello') ORDER BY rank DESC`)
      await driver.exec(`DROP TABLE ${table}`)
      return { supported: result.rows.length >= 2, notes: 'PostgreSQL ts_rank' }
    }
    catch (e) {
      errors.push(await failed('ts_rank', e))
    }

    return { supported: false, error: errors.join('; ') }
  },
}
