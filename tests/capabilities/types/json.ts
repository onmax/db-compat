import type { CapabilityTest } from '../../types'
import { testNativeColumn } from './test-native-column'

export const capability: CapabilityTest = {
  id: 'type_json',
  category: 'types',
  description: 'JSON/JSONB column type',
  test: driver => testNativeColumn(driver, {
    declaration: driver.dialect === 'postgresql' ? 'JSONB' : 'JSON',
    nativeType: driver.dialect === 'postgresql' ? 'jsonb' : 'json',
    value: '\'{"key":"value"}\'',
    matches: driver.dialect === 'postgresql' ? `val->>'key' = 'value'` : `JSON_UNQUOTE(JSON_EXTRACT(val, '$.key')) = 'value'`,
    sqliteNote: 'The declaration accepts arbitrary text, including invalid JSON. SQLite JSON functions still work on valid JSON.',
  }),
}
