import type { CapabilityTest } from '../../types'

export const capability: CapabilityTest = {
  id: 'COMMIT',
  category: 'transactions',
  description: 'Commit transaction',
  async test(driver) {
    try {
      await driver.exec('CREATE TABLE IF NOT EXISTS _test_commit (id INTEGER PRIMARY KEY)')
      await driver.exec('BEGIN')
      await driver.exec('INSERT INTO _test_commit (id) VALUES (2)')
      await driver.exec('ROLLBACK')
      await driver.exec('BEGIN')
      await driver.exec('INSERT INTO _test_commit (id) VALUES (1)')
      await driver.exec('COMMIT')
      try {
        await driver.exec('ROLLBACK')
      }
      catch (error) {
        if (!/no transaction is active/i.test((error as Error).message))
          throw error
      }
      const result = await driver.query('SELECT id FROM _test_commit ORDER BY id')
      await driver.exec('DROP TABLE _test_commit')
      return { supported: result.rows.length === 1 && result.rows[0].id === 1 }
    }
    catch (error) {
      try {
        await driver.exec('DROP TABLE _test_commit')
      }
      catch {}
      return { supported: false, error: (error as Error).message }
    }
  },
}
