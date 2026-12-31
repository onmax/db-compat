import type { CapabilityTest } from '../../types'
import { asText, testColumn } from './test-column'

export const capability: CapabilityTest = {
  id: 'type_date',
  category: 'types',
  description: 'DATE type',
  async test(driver) {
    try {
      return { supported: await testColumn(driver, 'DATE', '\'2024-01-15\'', asText(driver), '2024-01-15') }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
  },
}
