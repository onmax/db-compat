import type { CapabilityTest } from '../../types'
import { asText, testColumn } from './test-column'

export const capability: CapabilityTest = {
  id: 'type_array',
  category: 'types',
  description: 'Array column type',
  async test(driver) {
    try {
      return { supported: await testColumn(driver, 'INTEGER[]', '\'{1,2,3}\'', asText(driver), '{1,2,3}') }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
  },
}
