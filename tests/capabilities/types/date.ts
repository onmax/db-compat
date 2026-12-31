import type { CapabilityTest } from '../../types'
import { testNativeColumn } from './test-native-column'

export const capability: CapabilityTest = {
  id: 'type_date',
  category: 'types',
  description: 'DATE type',
  test: driver => testNativeColumn(driver, {
    declaration: 'DATE',
    nativeType: 'date',
    value: '\'2024-01-15\'',
    matches: 'val = DATE \'2024-01-15\'',
    sqliteNote: 'The declaration accepts arbitrary text. SQLite date functions can still operate on date strings.',
  }),
}
