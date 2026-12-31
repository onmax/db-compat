import type { CapabilityTest } from '../../types'

export const capability: CapabilityTest = {
  id: 'BEGIN',
  category: 'transactions',
  description: 'Explicit transaction start with BEGIN statement',
  async test(driver) {
    await driver.exec('CREATE TABLE _test_begin (id INTEGER PRIMARY KEY)')
    try {
      await driver.exec('BEGIN')
      await driver.exec('INSERT INTO _test_begin VALUES (1)')
      const pending = await driver.query('SELECT id FROM _test_begin')
      await driver.exec('ROLLBACK')
      const rolledBack = await driver.query('SELECT id FROM _test_begin')
      return { supported: pending.rows[0]?.id === 1 && rolledBack.rows.length === 0 }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
    finally {
      await driver.exec('DROP TABLE _test_begin')
    }
  },
}
