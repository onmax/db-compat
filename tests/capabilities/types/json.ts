import type { CapabilityTest } from '../../types'
import { testColumn } from './test-column'

export const capability: CapabilityTest = {
  id: 'type_json',
  category: 'types',
  description: 'JSON/JSONB column type',
  async test(driver) {
    try {
      const read = {
        postgresql: 'val->>\'key\'',
        sqlite: 'json_extract(val, \'$.key\')',
        mysql: 'json_unquote(json_extract(val, \'$.key\'))',
      }[driver.dialect]
      const type = driver.dialect === 'postgresql' ? 'JSONB' : 'JSON'
      return { supported: await testColumn(driver, type, `'{"key":"value"}'`, read, 'value') }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
  },
}
