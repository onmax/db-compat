import type { CapabilityTest } from '../../types'
import { testNativeColumn } from './test-native-column'

export const capability: CapabilityTest = {
  id: 'type_boolean',
  category: 'types',
  description: 'Boolean type support',
  test: driver => testNativeColumn(driver, {
    declaration: 'BOOLEAN',
    nativeType: 'boolean',
    value: 'TRUE',
    matches: 'val IS TRUE',
    sqliteNote: 'The declaration accepts arbitrary text. SQLite uses integers for boolean values.',
  }),
}
