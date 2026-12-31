<script setup lang="ts">
import type { CapabilityResult, TargetDefinition } from 'db-compat-data'
import { compatData } from 'db-compat-data'

const dialog = useTemplateRef('dialog')
const selection = shallowRef<{
  target: TargetDefinition
  capability?: string
  result?: CapabilityResult
  status?: string
}>()
const meta = computed(() => selection.value && compatData.__meta.targets[selection.value.target.id])

async function open(details: NonNullable<typeof selection.value>) {
  selection.value = details
  await nextTick()
  dialog.value?.showModal()
}

defineExpose({ open })

const links: Record<TargetDefinition['id'], { repo: string, docs: string }> = {
  'better-sqlite3': { repo: 'https://github.com/WiseLibs/better-sqlite3', docs: 'https://github.com/WiseLibs/better-sqlite3/blob/master/docs/api.md' },
  'libsql': { repo: 'https://github.com/tursodatabase/libsql', docs: 'https://docs.turso.tech/libsql' },
  'bun-sqlite': { repo: 'https://github.com/oven-sh/bun', docs: 'https://bun.sh/docs/api/sqlite' },
  'node-sqlite': { repo: 'https://github.com/nodejs/node', docs: 'https://nodejs.org/api/sqlite.html' },
  'sqlite3': { repo: 'https://github.com/TryGhost/node-sqlite3', docs: 'https://github.com/TryGhost/node-sqlite3/wiki/API' },
  'cloudflare-d1': { repo: 'https://github.com/cloudflare/workers-sdk', docs: 'https://developers.cloudflare.com/d1/' },
  'pglite': { repo: 'https://github.com/electric-sql/pglite', docs: 'https://pglite.dev/docs' },
  'postgresql': { repo: 'https://github.com/brianc/node-postgres', docs: 'https://node-postgres.com/' },
  'hyperdrive-postgresql': { repo: 'https://github.com/cloudflare/workers-sdk', docs: 'https://developers.cloudflare.com/hyperdrive/' },
  'mysql2': { repo: 'https://github.com/sidorares/node-mysql2', docs: 'https://sidorares.github.io/node-mysql2/docs' },
  'planetscale': { repo: 'https://github.com/planetscale/database-js', docs: 'https://planetscale.com/docs' },
  'hyperdrive-mysql': { repo: 'https://github.com/cloudflare/workers-sdk', docs: 'https://developers.cloudflare.com/hyperdrive/' },
}
</script>

<template>
  <dialog ref="dialog" closedby="any" aria-labelledby="driver-title" class="m-auto w-96 max-w-[calc(100%-2rem)] rounded-lg border border-border bg-bg p-5 text-fg backdrop:bg-black/40 [overflow-wrap:anywhere]">
    <template v-if="selection">
      <div class="flex items-start justify-between gap-3">
        <h2 id="driver-title" class="font-mono font-medium">
          {{ selection.target.name }}
          <span v-if="selection.capability" class="block text-sm">{{ selection.capability }}</span>
        </h2>
        <form method="dialog">
          <button autofocus class="min-h-11 px-2 -my-2 rounded hover:bg-bg-muted text-sm">
            Close
          </button>
        </form>
      </div>
      <p v-if="selection.status" class="mt-4 font-medium">
        {{ selection.status }}
      </p>
      <p v-if="selection.result?.notes" class="mt-2 text-sm">
        {{ selection.result.notes }}
      </p>
      <pre v-if="selection.result?.error" class="mt-2 p-3 whitespace-pre-wrap bg-bg-subtle text-xs">{{ selection.result.error }}</pre>
      <div class="mt-4 text-sm text-fg-muted">
        <template v-if="meta">
          <p class="font-mono">
            {{ meta.driver }} · {{ meta.version }}
          </p>
          <p v-if="selection.target.id.startsWith('hyperdrive-')" class="my-2">
            These tests use a mock Hyperdrive binding and connect directly to the database.
          </p>
          <p>{{ meta.dialect }} · Generated <NuxtTime :datetime="meta.generatedAt" locale="en" date-style="medium" /></p>
        </template>
        <p v-else>
          No test data for this driver.
        </p>
      </div>
      <div class="flex gap-5 mt-2 text-sm">
        <a :href="links[selection.target.id].docs" class="py-3">Driver docs</a>
        <a :href="links[selection.target.id].repo" class="py-3">GitHub</a>
      </div>
    </template>
  </dialog>
</template>
