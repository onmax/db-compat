import type { CapabilityTest } from '../../types'
import { testNativeColumn } from './test-native-column'

export const capability: CapabilityTest = {
  id: 'type_uuid',
  category: 'types',
  description: 'UUID type',
  test: driver => testNativeColumn(driver, {
    declaration: 'UUID',
    nativeType: 'uuid',
    value: '\'550e8400-e29b-41d4-a716-446655440000\'',
    matches: 'val = UUID \'550e8400-e29b-41d4-a716-446655440000\'',
    sqliteNote: 'The declaration accepts arbitrary text. SQLite has no native UUID column type.',
  }),
}
