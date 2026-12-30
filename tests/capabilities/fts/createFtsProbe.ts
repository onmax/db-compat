import type { TestDriver } from '../../drivers/types'

export function createFtsProbe(driver: TestDriver, name: string): { table: string, failed: (label: string, error: unknown) => Promise<string> } {
  const table = `${name}_${crypto.randomUUID().replaceAll('-', '')}`
  return {
    table,
    async failed(label, error) {
      try {
        await driver.exec(`DROP TABLE IF EXISTS ${table}`)
      }
      catch {}
      const message = error instanceof Error ? error.message : String(error)
      return `${label}: ${message.replaceAll(table, name)}`
    },
  }
}
