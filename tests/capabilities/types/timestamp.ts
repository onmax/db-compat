import type { CapabilityTest } from '../../types'
import { testNativeColumn } from './test-native-column'

export const capability: CapabilityTest = {
  id: 'type_timestamp',
  category: 'types',
  description: 'TIMESTAMP type',
  test: driver => testNativeColumn(driver, {
    declaration: 'TIMESTAMP',
    nativeType: driver.dialect === 'postgresql' ? 'timestamp without time zone' : 'timestamp',
    value: '\'2024-01-15 12:30:00\'',
    matches: 'val = TIMESTAMP \'2024-01-15 12:30:00\'',
    sqliteNote: 'The declaration accepts arbitrary text. SQLite date functions can still operate on timestamp strings.',
  }),
}
