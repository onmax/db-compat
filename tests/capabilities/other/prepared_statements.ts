import type { CapabilityTest } from '../../types'

export const capability: CapabilityTest = {
  id: 'prepared_statements',
  category: 'other',
  description: 'Prepared statements',
  async test(driver) {
    await driver.exec('CREATE TABLE _test_prep (id INTEGER, name TEXT)')
    try {
      await driver.exec('INSERT INTO _test_prep VALUES (1, \'test\'), (2, \'other\')')
      const placeholder = driver.dialect === 'postgresql' ? '$1' : '?'
      const sql = `SELECT id FROM _test_prep WHERE name = ${placeholder}`
      const first = await driver.query(sql, ['test'])
      const second = await driver.query(sql, ['other'])
      return { supported: first.rows.length === 1 && first.rows[0].id === 1 && second.rows.length === 1 && second.rows[0].id === 2 }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
    finally {
      await driver.exec('DROP TABLE _test_prep')
    }
  },
}
