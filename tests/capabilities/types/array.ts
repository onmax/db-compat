import type { CapabilityTest } from '../../types'
import { testNativeColumn } from './test-native-column'

export const capability: CapabilityTest = {
  id: 'type_array',
  category: 'types',
  description: 'Array column type',
  test: driver => testNativeColumn(driver, {
    declaration: 'INTEGER[]',
    nativeType: 'array',
    value: '\'{1,2,3}\'',
    matches: 'cardinality(val) = 3 AND val[2] = 2',
    sqliteNote: 'The declaration accepts arbitrary text. SQLite has no native array column type.',
  }),
}
