<script setup lang="ts">
import type { Db0Capabilities, TargetId } from 'db-compat-data'
import { db0Capabilities } from 'db-compat-data'

const db0CapabilityList: { key: keyof Db0Capabilities, description: string }[] = [
  { key: 'supportsJSON', description: 'JSON column type' },
  { key: 'supportsBooleans', description: 'Boolean flag by dialect' },
  { key: 'supportsArrays', description: 'Array column type' },
  { key: 'supportsDates', description: 'Native DATE type' },
  { key: 'supportsUUIDs', description: 'UUID type support' },
  { key: 'supportsTransactions', description: 'Start a transaction (BEGIN)' },
  { key: 'supportsBatch', description: 'Atomic batch execution' },
]

const rows = db0CapabilityList.map(cap => ({
  ...cap,
  result(id: TargetId) {
    const supported = db0Capabilities[id]?.[cap.key]
    return supported == null ? undefined : { supported }
  },
}))
</script>

<template>
  <CapabilityMatrix db0 :groups="[{ rows }]">
    Compare the flags <a href="https://github.com/unjs/db0">db0</a> uses for each driver.
    The boolean flag comes from the SQL dialect. Other flags come from automated tests.
  </CapabilityMatrix>
</template>
