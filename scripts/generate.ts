import type { CompatibilityDataV2, TargetId, TargetMetadata } from '../packages/data/src/types'
import type { TargetRun } from './run-target'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { Miniflare } from 'miniflare'
import { capabilities, sqlCategories, targets } from '../packages/data/src/index'
import { createBetterSqlite3Driver } from '../tests/drivers/better-sqlite3'
import { createD1Driver } from '../tests/drivers/cloudflare-d1'
import { createLibsqlDriver } from '../tests/drivers/libsql'
import { createMysql2Driver } from '../tests/drivers/mysql2'
import { createNodeSqliteDriver } from '../tests/drivers/node-sqlite'
import { createPgDriver } from '../tests/drivers/pg'
import { createPgliteDriver } from '../tests/drivers/pglite'
import { createSqlite3Driver } from '../tests/drivers/sqlite3'
import { packageVersion, runTarget } from './run-target'

const check = process.argv[2] === '--check'
if (process.argv.length > (check ? 3 : 2))
  throw new Error('Usage: pnpm generate [--check]')

const { POSTGRESQL_URL, MYSQL_URL } = process.env
if (!POSTGRESQL_URL || !MYSQL_URL)
  throw new Error('Set POSTGRESQL_URL and MYSQL_URL to disposable databases before generating the matrix')

async function runLocalD1() {
  const mf = new Miniflare({ modules: true, script: 'export default {}', d1Databases: ['DB'], port: 0 })
  try {
    const require = createRequire(import.meta.url)
    const requireFromMiniflare = createRequire(require.resolve('miniflare/package.json'))
    const workerdVersion: string = requireFromMiniflare('workerd/package.json').version
    return await runTarget(createD1Driver(await mf.getD1Database('DB')), packageVersion('miniflare'), workerdVersion)
  }
  finally {
    await mf.dispose()
  }
}

const unmeasuredTargets = ['hyperdrive-postgresql', 'hyperdrive-mysql', 'planetscale'] as const
type MeasuredTargetId = Exclude<TargetId, typeof unmeasuredTargets[number]>

function isMeasured(id: TargetId): id is MeasuredTargetId {
  return !(unmeasuredTargets as readonly TargetId[]).includes(id)
}

const runners = {
  'better-sqlite3': () => runTarget(createBetterSqlite3Driver(), packageVersion('better-sqlite3')),
  'libsql': () => runTarget(createLibsqlDriver(), packageVersion('@libsql/client')),
  'bun-sqlite': () => JSON.parse(execFileSync('bun', ['run', fileURLToPath(new URL('./generate-bun.ts', import.meta.url))], { encoding: 'utf8' })) as TargetRun,
  'node-sqlite': async () => runTarget(await createNodeSqliteDriver(), process.versions.node),
  'sqlite3': async () => runTarget(await createSqlite3Driver(), packageVersion('sqlite3')),
  'cloudflare-d1': runLocalD1,
  'pglite': () => runTarget(createPgliteDriver(), packageVersion('@electric-sql/pglite')),
  'postgresql': async () => runTarget(await createPgDriver(POSTGRESQL_URL), packageVersion('pg')),
  'mysql2': async () => runTarget(await createMysql2Driver(MYSQL_URL), packageVersion('mysql2')),
} satisfies Record<MeasuredTargetId, () => Promise<TargetRun> | TargetRun>

const path = fileURLToPath(new URL('../packages/data/data.json', import.meta.url))
const runs: [TargetId, TargetRun][] = []
const metadata: Partial<Record<TargetId, TargetMetadata>> = {}

for (const { id, driver, dialect } of targets) {
  if (!isMeasured(id))
    continue
  console.log(`Testing ${id}`)
  const { version, engineVersion, results } = await runners[id]()
  if (!version || !engineVersion || capabilities.some(cap => typeof results[cap.id]?.supported !== 'boolean'))
    throw new Error(`${id} did not produce a complete run`)
  metadata[id] = { driver, version, dialect, engineVersion }
  runs.push([id, { version, engineVersion, results }])
}

if (runs.length !== Object.keys(runners).length || runs.length !== Object.keys(metadata).length)
  throw new Error('The target catalog must list each measured target exactly once')

const data: CompatibilityDataV2 = {
  __meta: {
    version: '0.2.0',
    targets: metadata,
  },
  sql: Object.fromEntries(sqlCategories.map(category => [
    category,
    Object.fromEntries(capabilities.filter(cap => cap.category === category).map(cap => [
      cap.id,
      { description: cap.description, support: Object.fromEntries(runs.map(([id, run]) => [id, run.results[cap.id]])) },
    ])),
  ])) as CompatibilityDataV2['sql'],
}

const output = `${JSON.stringify(data, null, 2)}\n`
if (check) {
  if (output !== readFileSync(path, 'utf8'))
    throw new Error('data.json differs from fresh runs. Run pnpm generate and commit the generated data.')
}
else {
  writeFileSync(path, output)
}
