import type { CapabilityTest } from '../../types'
import { jsonValue } from './value'

export const capability: CapabilityTest = {
  id: 'JSON_EXTRACT',
  category: 'json',
  description: 'Extract JSON values',
  async test(driver) {
    try {
      try {
        const result = await driver.query(`SELECT '{"key": "value"}'::jsonb->>'key' as val`)
        if (jsonValue(result.rows[0]?.val) === 'value')
          return { supported: true, notes: 'PostgreSQL JSONB syntax' }
      }
      catch {}
      const result = await driver.query(`SELECT json_extract('{"key": "value"}', '$.key') as val`)
      return { supported: jsonValue(result.rows[0]?.val) === 'value', notes: 'json_extract function' }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
  },
}
