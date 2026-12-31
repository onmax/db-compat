import type { CapabilityTest } from '../../types'

export const capability: CapabilityTest = {
  id: 'batch_atomicity',
  category: 'transactions',
  description: 'Atomic batch execution',
  async test(driver) {
    const insert = (id: number): string => `INSERT INTO _test_batch (id) VALUES (${id})`
    const batch = driver.batch ?? (statements => driver.exec(statements.join('; ')))
    await driver.exec('CREATE TABLE _test_batch (id INTEGER PRIMARY KEY)')
    try {
      await batch([insert(1), insert(2)])
      const { rows } = await driver.query('SELECT id FROM _test_batch ORDER BY id')
      if (rows.length !== 2 || rows[0].id !== 1 || rows[1].id !== 2)
        return { supported: false, notes: 'Batch did not execute both statements' }

      try {
        await batch([insert(3), insert(1)])
      }
      catch (error) {
        if (!/unique constraint|duplicate (?:key|entry)/i.test((error as Error).message))
          throw error
        const { rows } = await driver.query('SELECT id FROM _test_batch ORDER BY id')
        if (rows.length === 2 && rows[0].id === 1 && rows[1].id === 2)
          return { supported: true }
        return { supported: false, notes: 'The first statement persisted after the second failed' }
      }
      return { supported: false, notes: 'Batch did not reject a duplicate key' }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
    finally {
      await driver.exec('DROP TABLE _test_batch')
    }
  },
}
