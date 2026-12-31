import type { CapabilityTest } from '../../types'
import { asText, testColumn } from './test-column'

export const capability: CapabilityTest = {
  id: 'type_timestamp',
  category: 'types',
  description: 'TIMESTAMP type',
  async test(driver) {
    try {
      return { supported: await testColumn(driver, 'TIMESTAMP', '\'2024-01-15 12:30:00\'', asText(driver), '2024-01-15 12:30:00') }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
  },
}
