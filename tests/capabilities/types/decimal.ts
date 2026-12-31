import type { CapabilityTest } from '../../types'
import { asText, testColumn } from './test-column'

export const capability: CapabilityTest = {
  id: 'type_decimal',
  category: 'types',
  description: 'DECIMAL/NUMERIC type',
  async test(driver) {
    try {
      return { supported: await testColumn(driver, 'DECIMAL(10,2)', '12345.67', asText(driver), '12345.67') }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
  },
}
