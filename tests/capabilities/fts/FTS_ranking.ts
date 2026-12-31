import type { CapabilityTest } from '../../types'
import { searchStatements } from './search'

export const capability: CapabilityTest = {
  id: 'FTS_ranking',
  category: 'fts',
  description: 'FTS ranking/scoring',
  async test(driver) {
    const table = '_test_fts_rank'
    const { create, matches, score, order } = searchStatements(driver, table)
    try {
      await driver.exec(create)
      try {
        await driver.exec(`INSERT INTO ${table} VALUES ('hello world'), ('hello hello'), ('goodbye world')`)
        const { rows } = await driver.query(`SELECT content, ${score} AS score FROM ${table} WHERE ${matches} ORDER BY score ${order}`)
        const scoreDifference = Number(rows[0]?.score) - Number(rows[1]?.score)
        const ranked = order === 'ASC' ? scoreDifference < 0 : scoreDifference > 0
        return { supported: rows.length === 2 && rows[0].content === 'hello hello' && rows[1].content === 'hello world' && ranked }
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
