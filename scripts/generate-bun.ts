import { createBunSqliteDriver } from '../tests/drivers/bun-sqlite'
import { runTarget } from './run-target'

const run = await runTarget(createBunSqliteDriver(), Bun.version)
console.log(JSON.stringify(run))
