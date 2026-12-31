import type { CapabilityTest } from '../../types'
import { asText, testColumn } from './test-column'

export const capability: CapabilityTest = {
  id: 'type_uuid',
  category: 'types',
  description: 'UUID type',
  async test(driver) {
    try {
      const uuid = '550e8400-e29b-41d4-a716-446655440000'
      return { supported: await testColumn(driver, 'UUID', `'${uuid}'`, asText(driver), uuid) }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
  },
}
