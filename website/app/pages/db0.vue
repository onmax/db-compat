<template>
  <div class="min-h-screen bg-bg text-fg">
    <!-- Hero -->
    <header class="relative text-center py-16 px-4">
      <div class="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <h1 class="text-4xl sm:text-5xl font-mono font-medium mb-3 text-fg">db0 Capabilities</h1>
      <p class="text-base max-w-lg mx-auto text-fg-muted leading-relaxed">
        Simplified capability matrix for <NuxtLink to="https://github.com/unjs/db0" external class="underline hover:text-fg">db0</NuxtLink> users.
        Shows the 7 key capabilities exposed by the db0 abstraction layer.
      </p>
      <div class="flex gap-4 justify-center mt-4">
        <NuxtLink to="/" class="text-sm text-fg-subtle hover:text-fg transition-colors">← Full SQL Matrix</NuxtLink>
        <NuxtLink to="https://github.com/onmax/db-compat" external class="text-sm text-fg-subtle hover:text-fg transition-colors">GitHub →</NuxtLink>
      </div>
    </header>

    <!-- Matrix -->
    <main class="mx-auto px-4 pb-16">
      <CapabilityMatrix v-slot="{ columns }">
        <tr v-for="(cap, capIdx) in db0CapabilityList" :key="cap.key" class="group transition-colors hover:bg-bg-subtle" :class="capIdx > 0 && 'border-t border-border-subtle'">
          <td class="p-2">
            <span class="font-mono text-sm text-fg">{{ cap.key }}</span>
            <p class="text-xs mt-0.5 text-fg-subtle">{{ cap.description }}</p>
          </td>
          <td v-for="column in columns" :key="column.id" class="p-2 text-center" :class="{ 'border-l border-l-border-subtle': column.startsDialect }">
            <template v-if="column.hasData">
              <UIcon v-if="db0Capabilities[column.id]?.[cap.key]" name="carbon:checkmark" class="size-4 mx-auto text-fg-muted" />
            </template>
            <span v-else class="text-fg-subtle/40">—</span>
          </td>
        </tr>
      </CapabilityMatrix>
    </main>

    <!-- Footer -->
    <footer class="text-center text-sm py-8 px-4 text-fg-subtle border-t border-border-subtle">
      <p class="mb-2">Generated <NuxtTime :datetime="compatData.__meta.generatedAt" date-style="medium" /></p>
      <div class="flex gap-4 justify-center">
        <NuxtLink to="https://unjs.io" external>UnJS</NuxtLink>
        <NuxtLink to="https://github.com/onmax/db-compat" external>GitHub</NuxtLink>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import type { Db0Capabilities } from 'db-compat-data'
import { compatData, db0Capabilities } from 'db-compat-data'

const db0CapabilityList: { key: keyof Db0Capabilities, description: string }[] = [
  { key: 'supportsJSON', description: 'JSON column type and operations' },
  { key: 'supportsBooleans', description: 'Native boolean type' },
  { key: 'supportsArrays', description: 'Array column type' },
  { key: 'supportsDates', description: 'Native DATE type' },
  { key: 'supportsUUIDs', description: 'UUID type support' },
  { key: 'supportsTransactions', description: 'Transaction support (BEGIN/COMMIT)' },
  { key: 'supportsBatch', description: 'Atomic batch execution' },
]
</script>
