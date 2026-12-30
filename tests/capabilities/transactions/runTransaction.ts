import type { TestDriver } from '../../drivers/types'

export async function runTransaction(driver: TestDriver, statements: string[], end: 'COMMIT' | 'ROLLBACK'): Promise<void> {
  await driver.exec('BEGIN')
  try {
    for (const sql of statements)
      await driver.exec(sql)
    await driver.exec(end)
  }
  catch (error) {
    try {
      await driver.exec('ROLLBACK')
    }
    catch {}
    throw error
  }
}
