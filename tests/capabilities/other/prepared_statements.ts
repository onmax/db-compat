import type { TestDriver } from '../../drivers/types'
import type { CapabilityTest } from '../../types'

async function mysqlExecutions(driver: TestDriver): Promise<number> {
  const { rows } = await driver.query(`SHOW SESSION STATUS LIKE 'Com_stmt_execute'`)
  return Number(rows[0]?.Value)
}

export const capability: CapabilityTest = {
  id: 'prepared_statements',
  category: 'other',
  description: 'Prepared statements',
  async test(driver) {
    try {
      const sql = driver.dialect === 'postgresql' ? 'SELECT $1::text AS value' : 'SELECT ? AS value'
      const initialExecutions = driver.dialect === 'mysql' ? await mysqlExecutions(driver) : 0
      for (const value of ['first', `second's value`]) {
        const { rows } = await driver.query(sql, [value])
        if (rows[0]?.value !== value)
          return { supported: false, notes: 'The statement returned the wrong bound value' }
      }
      if (driver.dialect === 'mysql' && await mysqlExecutions(driver) - initialExecutions !== 2)
        return { supported: false, notes: 'The server did not execute both prepared statements' }
      return { supported: true }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
  },
}
