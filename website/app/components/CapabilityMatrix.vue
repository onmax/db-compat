<script setup lang="ts">
import type { CapabilityResult, TargetId } from 'db-compat-data'
import { compatData, getTargetsByDialect } from 'db-compat-data'

const props = defineProps<{
  db0?: boolean
  groups: { category?: string, rows: { key: string, description: string, result: (id: TargetId) => CapabilityResult | undefined }[] }[]
}>()

const details = useTemplateRef('details')
const dialects = [
  { label: 'SQLite', targets: getTargetsByDialect('sqlite') },
  { label: 'PostgreSQL', targets: getTargetsByDialect('postgresql') },
  { label: 'MySQL', targets: getTargetsByDialect('mysql') },
].filter(group => group.targets.length)

const columns = dialects.flatMap(({ targets }, groupIndex) => targets.map((target, index) => ({
  target,
  startsDialect: index === 0 && groupIndex > 0,
})))

const labels = props.db0 ? ['Yes', 'No', 'No data'] as const : ['Passed', 'Failed', 'No data'] as const
const symbols = ['✓', '×', '—']
const sections = computed(() => props.groups.map(group => ({
  ...group,
  rows: group.rows.map(row => ({
    ...row,
    cells: columns.map(({ target, startsDialect }) => {
      const result = compatData.__meta.targets[target.id] ? row.result(target.id) : undefined
      const index = result?.supported == null ? 2 : result.supported ? 0 : 1
      return { target, startsDialect, result, status: labels[index], symbol: symbols[index] }
    }),
  })),
})))

function revealCell(event: FocusEvent) {
  if (event.target instanceof HTMLButtonElement && event.target.matches(':focus-visible'))
    event.target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

function moveFocus(event: KeyboardEvent) {
  if (!(event.target instanceof HTMLButtonElement) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
    return
  const offsets: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -columns.length,
    ArrowDown: columns.length,
  }
  const offset = offsets[event.key]
  if (!offset)
    return
  const buttons = Array.from(event.target.closest('table')!.querySelectorAll('button'))
  const index = buttons.indexOf(event.target)
  const next = index + offset
  if (Math.abs(offset) === 1 && Math.floor(index / columns.length) !== Math.floor(next / columns.length))
    return
  event.preventDefault()
  buttons[next]?.focus()
}
</script>

<template>
  <div class="mx-auto max-w-[90rem] px-3 sm:px-6">
    <header class="py-5 sm:py-8">
      <div class="flex items-center justify-between gap-3">
        <h1 class="font-mono text-2xl font-medium">
          db-compat<span v-if="db0" class="text-fg-muted"> / db0</span>
        </h1>
        <ThemeToggle />
      </div>
      <p class="mt-2 text-fg-muted text-pretty">
        <slot />
      </p>
      <nav class="flex gap-5 text-sm">
        <NuxtLink class="py-3" :to="db0 ? '/' : '/db0'">
          {{ db0 ? 'Full SQL results' : 'db0 capabilities' }}
        </NuxtLink>
        <NuxtLink class="py-3" to="/how-it-works">
          How it works
        </NuxtLink>
      </nav>
    </header>
    <main>
      <div class="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-fg-muted">
        <div class="flex gap-4">
          <span v-for="(label, i) in labels" :key="label"><b class="font-mono text-fg">{{ symbols[i] }}</b> {{ label }}</span>
        </div>
        <p>Select a driver or result for details. Move with the arrow keys.</p>
      </div>
      <a href="#sources" class="sr-only focus:not-sr-only">Skip results</a>
      <div class="matrix overflow-auto rounded-md border border-border" tabindex="0" role="region" :aria-label="db0 ? 'db0 capabilities' : 'SQL test results'">
        <table class="w-full table-fixed border-separate border-spacing-0 text-sm" @keydown="moveFocus" @focusin="revealCell">
          <colgroup>
            <col class="w-[var(--label)]">
          </colgroup>
          <colgroup v-for="group in dialects" :key="group.label">
            <col v-for="target in group.targets" :key="target.id" class="w-[5.25rem]">
          </colgroup>
          <thead class="sticky top-0 z-10 bg-bg-subtle">
            <tr>
              <th rowspan="2" scope="col" class="sticky left-0 z-10 border-r border-border bg-bg-subtle px-3 text-left font-medium">
                Capability
              </th>
              <th v-for="(group, index) in dialects" :key="group.label" :class="{ 'border-l': index > 0 }" :colspan="group.targets.length" scope="colgroup" class="border-border py-2 text-left text-xs font-medium">
                <span class="sticky left-[var(--label)] inline-block px-2">{{ group.label }}</span>
              </th>
            </tr>
            <tr>
              <th v-for="{ target, startsDialect } in columns" :key="target.id" scope="col" class="border-border font-normal" :class="{ 'border-l': startsDialect }">
                <button aria-haspopup="dialog" class="text-xs font-medium" :aria-label="target.name" @click="details?.open({ target })">
                  {{ target.id.startsWith('hyperdrive-') ? 'Hyperdrive' : target.name }}
                </button>
              </th>
            </tr>
          </thead>
          <tbody v-for="group in sections" :key="group.category">
            <tr v-if="group.category">
              <th scope="rowgroup" :colspan="columns.length + 1" class="border-t border-border bg-bg-muted py-1 text-left">
                <span class="sticky left-0 inline-block px-3 font-mono text-xs font-medium uppercase tracking-wide text-fg-muted">{{ group.category }}</span>
              </th>
            </tr>
            <tr v-for="row in group.rows" :key="row.key" class="group hover:bg-bg-subtle focus-within:bg-bg-subtle">
              <th scope="row" class="sticky left-0 border-r border-r-border border-t border-border-subtle bg-bg px-3 py-2 text-left font-normal group-hover:bg-bg-subtle group-focus-within:bg-bg-subtle">
                <span class="font-mono text-xs"><template v-for="(part, i) in row.key.split(/(?<=_)|(?<=[a-z])(?=[A-Z])/)" :key="i"><wbr v-if="i">{{ part }}</template></span>
                <span class="block text-xs text-fg-muted">{{ row.description }}</span>
              </th>
              <td v-for="cell in row.cells" :key="cell.target.id" class="border-t border-border-subtle" :class="{ 'border-l border-l-border': cell.startsDialect }">
                <button
                  :aria-label="`${cell.target.name}, ${row.key}, ${cell.status}`" aria-haspopup="dialog"
                  class="font-mono text-lg" :class="{ 'text-fg-muted': !cell.result?.supported }"
                  @click="details?.open({ ...cell, capability: row.key })"
                >
                  {{ cell.symbol }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <DriverDetails ref="details" />
    </main>
    <footer id="sources" tabindex="-1" class="flex flex-wrap gap-x-5 py-5 text-sm text-fg-muted">
      <span>Generated <NuxtTime :datetime="compatData.__meta.generatedAt" locale="en" date-style="medium" /></span>
      <a href="https://unjs.io">UnJS</a>
      <a href="https://github.com/onmax/db-compat">GitHub</a>
    </footer>
  </div>
</template>

<style scoped>
.matrix {
  --label: clamp(8rem, 40vw, 10.75rem);
  max-height: 80dvh;
  scroll-padding: 7rem 0 0 var(--label);
  overflow-wrap: anywhere;
}
thead { box-shadow: 0 1px var(--border); }
table button {
  width: 100%;
  min-height: 3rem;
  padding: 0.25rem 0.125rem;
  cursor: pointer;
}
button:hover, button:active, button:focus-visible { background: var(--bg-muted); }
button:focus-visible, .matrix:focus-visible { outline: 2px solid var(--fg); outline-offset: -2px; }
</style>
