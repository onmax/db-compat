import type { CapabilityTest } from '../../types'
import { normalizeD1Error } from '../../types'
import { runTransaction } from './runTransaction'

export const capability: CapabilityTest = {
  id: 'BEGIN',
  category: 'transactions',
  description: 'Explicit transaction start with BEGIN statement',
  async test(driver) {
    try {
      await runTransaction(driver, ['SELECT 1'], 'COMMIT')
      return { supported: true }
    }
    catch (error) {
      return { supported: false, ...normalizeD1Error(error as Error) }
    }
  },
}
