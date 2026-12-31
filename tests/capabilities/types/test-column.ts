import type { TestDriver } from '../../drivers/types'

export async function testColumn(
  driver: TestDriver,
  sqlType: string,
  valid: string,
  read: string,
  expected: string,
): Promise<boolean> {
  const table = '_test_native_type'
  await driver.exec(`CREATE TABLE ${table} (val ${sqlType})`)
  try {
    await driver.exec(`INSERT INTO ${table} VALUES (${valid})`)
    const { rows } = await driver.query(`SELECT ${read} AS actual FROM ${table}`)
    if (rows.length !== 1 || String(rows[0].actual) !== expected)
      return false
    try {
      await driver.exec(`INSERT INTO ${table} VALUES ('not a valid value')`)
      return false
    }
    catch (error) {
      if (!/invalid input syntax|malformed array literal|incorrect .* value|invalid json text/i.test((error as Error).message))
        throw error
      return true
    }
  }
  finally {
    await driver.exec(`DROP TABLE ${table}`)
  }
}

export function asText(driver: TestDriver): string {
  return `CAST(val AS ${driver.dialect === 'mysql' ? 'CHAR' : 'TEXT'})`
}
