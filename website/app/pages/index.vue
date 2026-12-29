<script setup lang="ts">
import type { TargetId } from 'db-compat-data'
import { compatData } from 'db-compat-data'

const groups = Object.entries(compatData.sql).map(([category, caps]) => ({
  category,
  rows: Object.entries(caps).map(([key, cap]) => ({
    key,
    description: cap.description,
    result: (id: TargetId) => cap.support[id],
  })),
}))
</script>

<template>
  <CapabilityMatrix :groups="groups">
    Compare SQL tests across SQLite, PostgreSQL and MySQL drivers.
    Results depend on the driver version and test environment.
  </CapabilityMatrix>
</template>
