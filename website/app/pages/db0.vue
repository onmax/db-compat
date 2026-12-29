<script setup lang="ts">
import type { CapabilityEntry, Db0Capabilities, TargetId } from 'db-compat-data'
import { compatData, db0Capabilities } from 'db-compat-data'

const { types, transactions } = compatData.sql
const flags: { key: keyof Db0Capabilities, description: string, test?: CapabilityEntry }[] = [
  { key: 'supportsJSON', description: 'Accepts a JSONB or JSON column', test: types.type_json },
  { key: 'supportsBooleans', description: 'Boolean flag by dialect' },
  { key: 'supportsArrays', description: 'Accepts an INTEGER[] column', test: types.type_array },
  { key: 'supportsDates', description: 'Accepts a DATE column', test: types.type_date },
  { key: 'supportsUUIDs', description: 'Accepts a UUID column', test: types.type_uuid },
  { key: 'supportsTransactions', description: 'BEGIN and COMMIT', test: transactions.BEGIN },
  { key: 'supportsBatch', description: 'Atomic batch execution', test: transactions.batch_atomicity },
]

const rows = flags.map(({ key, description, test }) => ({
  key,
  description,
  result(id: TargetId) {
    const supported = db0Capabilities[id]?.[key]
    if (supported == null)
      return
    if (key === 'supportsBooleans')
      return { supported, notes: 'This flag is set by dialect. It is off for SQLite and on for PostgreSQL and MySQL.' }
    return { ...test?.support[id], supported }
  },
}))
</script>

<template>
  <CapabilityMatrix db0 :groups="[{ rows }]">
    Compare capability flags for <a href="https://github.com/unjs/db0">db0</a> drivers.
    The boolean flag comes from the SQL dialect. Other flags come from automated tests.
  </CapabilityMatrix>
</template>
