import type { CapabilityTest } from '../../types'
import { searchStatements } from './search'

export const capability: CapabilityTest = {
  id: 'FTS_basic',
  category: 'fts',
  description: 'Full-text search',
  async test(driver) {
    const table = '_test_fts'
    const { create, matches } = searchStatements(driver, table)
    try {
      await driver.exec(create)
      try {
        await driver.exec(`INSERT INTO ${table} VALUES ('hello world'), ('goodbye world')`)
        const { rows } = await driver.query(`SELECT content FROM ${table} WHERE ${matches}`)
        return { supported: rows.length === 1 && rows[0].content === 'hello world' }
      }
      finally {
        await driver.exec(`DROP TABLE ${table}`)
      }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
  },
}
