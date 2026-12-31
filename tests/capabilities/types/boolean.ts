import type { CapabilityTest } from '../../types'
import { testColumn } from './test-column'

export const capability: CapabilityTest = {
  id: 'type_boolean',
  category: 'types',
  description: 'Boolean type support',
  async test(driver) {
    try {
      return { supported: await testColumn(driver, 'BOOLEAN', 'TRUE', 'CASE WHEN val THEN 1 ELSE 0 END', '1') }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
  },
}
