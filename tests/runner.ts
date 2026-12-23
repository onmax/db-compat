import type { CapabilityId, CapabilityResult } from '../packages/data/src/types'
import type { TestDriver } from './drivers/types'
import { capabilities } from './capabilities'

const INFRA_ERROR_PATTERNS = [
  /database ".*" does not exist/i,
  /connection refused/i,
  /ECONNREFUSED/i,
  /connect ETIMEDOUT/i,
  /ENOTFOUND/i,
]

function isInfraError(msg: string): boolean {
  return INFRA_ERROR_PATTERNS.some(p => p.test(msg))
}

export type TestResults = Record<CapabilityId, CapabilityResult>

export async function runAllTests(driver: TestDriver): Promise<TestResults> {
  const results: Partial<TestResults> = {}
  for (const cap of capabilities) {
    let result: CapabilityResult
    try {
      result = await cap.test(driver)
    }
    catch (error) {
      result = { supported: false, error: (error as Error).message }
    }
    // Capability tests catch their own errors, so a database that is down comes back as an unsupported result.
    if (result.error && isInfraError(result.error))
      throw new Error(`Infrastructure error: ${result.error}`)
    results[cap.id as CapabilityId] = result
  }
  return results as TestResults
}
