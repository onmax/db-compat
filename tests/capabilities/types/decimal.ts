import type { CapabilityTest } from '../../types'
import { testNativeColumn } from './test-native-column'

export const capability: CapabilityTest = {
  id: 'type_decimal',
  category: 'types',
  description: 'DECIMAL/NUMERIC type',
  test: driver => testNativeColumn(driver, {
    declaration: 'DECIMAL(30,10)',
    nativeType: driver.dialect === 'postgresql' ? 'numeric' : 'decimal',
    value: '12345678901234567890.1234567890',
    matches: 'val = 12345678901234567890.1234567890',
    sqliteNote: 'The declaration accepts arbitrary text. SQLite numeric affinity provides no fixed-precision decimal domain.',
  }),
}
