import type { TestDriver } from '../tests/drivers/types'
import type { TestResults } from '../tests/runner'
import { readFileSync } from 'node:fs'
import { runAllTests } from '../tests/runner'

export interface TargetRun {
  version: string
  engineVersion: string
  results: TestResults
}

export function packageVersion(name: string): string {
  return JSON.parse(readFileSync(new URL(`../node_modules/${name}/package.json`, import.meta.url), 'utf8')).version
}

export async function runTarget(driver: TestDriver, version: string, workerdVersion?: string): Promise<TargetRun> {
  try {
    const versionQuery = {
      sqlite: 'sqlite_version()',
      postgresql: `current_setting('server_version')`,
      mysql: 'version()',
    }[driver.dialect]
    const { rows } = await driver.query(`SELECT ${workerdVersion ? '1' : versionQuery} AS version`)
    const engineVersion = workerdVersion ? `workerd ${workerdVersion}` : rows[0]?.version
    if (typeof engineVersion !== 'string' || !engineVersion || !version)
      throw new Error('Could not read the target version')
    const results = await runAllTests(driver)
    await driver.query('SELECT 1')
    return { version, engineVersion, results }
  }
  finally {
    await driver.close()
  }
}
