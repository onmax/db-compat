<script setup lang="ts">
import { compatData, getTargetsByDialect } from 'db-compat-data'

const dialects = [
  { label: 'SQLite', targets: getTargetsByDialect('sqlite') },
  { label: 'PostgreSQL', targets: getTargetsByDialect('postgresql') },
  { label: 'MySQL', targets: getTargetsByDialect('mysql') },
].filter(group => group.targets.length)

const columns = dialects.flatMap(({ targets }) => targets.map(({ id }, index) => ({
  id,
  hasData: id in compatData.__meta.targets,
  startsDialect: index === 0,
})))
</script>

<template>
  <div class="border border-border rounded-lg overflow-clip">
    <div class="sticky top-0 z-20 bg-bg">
      <table class="w-full text-sm border-collapse table-fixed">
        <colgroup>
          <col class="w-48">
          <col v-for="column in columns" :key="column.id" class="w-14">
        </colgroup>
        <thead>
          <tr>
            <th rowspan="2" class="text-left font-mono font-medium p-2 bg-bg-subtle text-fg border-b border-border-subtle">Capability</th>
            <th v-for="group in dialects" :key="group.label" :colspan="group.targets.length" class="text-center font-mono text-xs p-2 bg-bg-subtle text-fg-muted border-l border-l-border-subtle">
              {{ group.label }}
            </th>
          </tr>
          <tr>
            <th v-for="column in columns" :key="column.id" class="p-2 bg-bg-subtle align-middle text-center border-b border-border-subtle" :class="{ 'border-l border-l-border-subtle': column.startsDialect }">
              <ConnectorPopover :target="column.id" :has-data="column.hasData" />
            </th>
          </tr>
        </thead>
      </table>
    </div>
    <div>
      <table class="w-full text-sm border-collapse table-fixed">
        <colgroup>
          <col class="w-48">
          <col v-for="column in columns" :key="column.id" class="w-14">
        </colgroup>
        <tbody>
          <slot :columns="columns" />
        </tbody>
      </table>
    </div>
  </div>
</template>
