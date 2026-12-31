import type { CapabilityTest } from '../../types'
import { jsonValue } from './value'

export const capability: CapabilityTest = {
  id: 'JSON_SET',
  category: 'json',
  description: 'Modify JSON values',
  async test(driver) {
    try {
      try {
        const result = await driver.query(`SELECT jsonb_set('{"key": "old"}'::jsonb, '{key}', '"new"') as val`)
        if (JSON.stringify(jsonValue(result.rows[0]?.val)) === '{"key":"new"}')
          return { supported: true, notes: 'PostgreSQL jsonb_set' }
      }
      catch {}
      const result = await driver.query(`SELECT json_set('{"key": "old"}', '$.key', 'new') as val`)
      return { supported: JSON.stringify(jsonValue(result.rows[0]?.val)) === '{"key":"new"}', notes: 'json_set function' }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
  },
}
