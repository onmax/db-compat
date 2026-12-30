import type { CapabilityTest } from '../../types'
import { createFtsProbe } from './createFtsProbe'

export const capability: CapabilityTest = {
  id: 'FTS_basic',
  category: 'fts',
  description: 'Full-text search',
  async test(driver) {
    const { table, failed } = createFtsProbe(driver, '_test_fts')
    const errors: string[] = []

    // Try SQLite FTS5
    try {
      await driver.exec(`CREATE VIRTUAL TABLE ${table} USING fts5(content)`)
      await driver.exec(`INSERT INTO ${table} (content) VALUES ('hello world')`)
      const result = await driver.query(`SELECT * FROM ${table} WHERE ${table} MATCH 'hello'`)
      await driver.exec(`DROP TABLE ${table}`)
      return { supported: result.rows.length >= 1, notes: 'SQLite FTS5' }
    }
    catch (e) {
      errors.push(await failed('FTS5', e))
    }

    // Try PostgreSQL tsvector
    try {
      await driver.exec(`CREATE TABLE ${table} (content TEXT)`)
      await driver.exec(`INSERT INTO ${table} (content) VALUES ('hello world')`)
      const result = await driver.query(`SELECT * FROM ${table} WHERE to_tsvector('english', content) @@ to_tsquery('hello')`)
      await driver.exec(`DROP TABLE ${table}`)
      return { supported: result.rows.length >= 1, notes: 'PostgreSQL tsvector' }
    }
    catch (e) {
      errors.push(await failed('tsvector', e))
    }

    // Try MySQL FULLTEXT
    try {
      await driver.exec(`CREATE TABLE ${table} (content TEXT, FULLTEXT(content)) ENGINE=InnoDB`)
      await driver.exec(`INSERT INTO ${table} (content) VALUES ('hello world')`)
      const result = await driver.query(`SELECT * FROM ${table} WHERE MATCH(content) AGAINST('hello')`)
      await driver.exec(`DROP TABLE ${table}`)
      return { supported: result.rows.length >= 1, notes: 'MySQL FULLTEXT' }
    }
    catch (e) {
      errors.push(await failed('FULLTEXT', e))
    }

    return { supported: false, error: errors.join('; ') }
  },
}
