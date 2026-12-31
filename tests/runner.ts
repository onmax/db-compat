import type { CapabilityId, CapabilityResult } from '../packages/data/src/types'
import type { TestDriver } from './drivers/types'
import { capabilities as definitions } from '../packages/data/src/index'
import { capabilities } from './capabilities'

const INFRA_ERROR = /ECONN|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|EPIPE|PROTOCOL_CONNECTION_LOST|connection (?:refused|closed|terminated|reset)|database ".*" does not exist|access denied|password authentication failed|(?:table|relation) .* already exists|too many connections|disk I\/O error|database is (?:locked|read-only)/i

function isInfraError(error: unknown, capability: CapabilityId): boolean {
  if (!(error instanceof Error))
    return false
  if (error instanceof TypeError || (error instanceof RangeError && capability !== 'type_bigint'))
    return true
  const code = 'code' in error ? String(error.code) : ''
  return code.startsWith('08') || INFRA_ERROR.test(`${code} ${error.message}`) || isInfraError(error.cause, capability)
}

export type TestResults = Record<CapabilityId, CapabilityResult>

export async function runAllTests(driver: TestDriver): Promise<TestResults> {
  const planned = capabilities.map(({ id }) => id).sort()
  const expected = definitions.map(({ id }) => id).sort()
  if (planned.join(',') !== expected.join(','))
    throw new Error('Capability tests do not match the published catalog')

  const results: Partial<TestResults> = {}
  for (const cap of capabilities) {
    let calls = 0
    const infrastructureErrors: unknown[] = []
    const observe = async <T>(execute: () => Promise<T>): Promise<T> => {
      try {
        return await execute()
      }
      catch (error) {
        if (isInfraError(error, cap.id))
          infrastructureErrors.push(error)
        throw error
      }
      finally {
        calls++
      }
    }
    const result = await cap.test({
      ...driver,
      exec: sql => observe(() => driver.exec(sql)),
      query: (sql, params) => observe(() => driver.query(sql, params)),
      batch: driver.batch && (sql => observe(() => driver.batch!(sql))),
    })
    if (infrastructureErrors.length)
      throw new Error(`Infrastructure error in ${cap.id}`, { cause: infrastructureErrors[0] })
    if (!calls || typeof result?.supported !== 'boolean')
      throw new Error(`${cap.id} did not execute a capability test`)
    results[cap.id] = result
  }
  return results as TestResults
}
