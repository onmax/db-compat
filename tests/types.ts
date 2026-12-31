import type { CapabilityCategory, CapabilityResult } from '../packages/data/src/types'
import type { TestDriver } from './drivers/types'

export interface CapabilityTest {
  id: string
  category: CapabilityCategory
  description: string
  test: (driver: TestDriver) => Promise<CapabilityResult>
}
