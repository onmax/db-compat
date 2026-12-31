import type { CapabilityResult } from '../../../packages/data/src/types'
import type { TestDriver } from '../../drivers/types'

interface ColumnType {
  declaration: string
  nativeType: string
  value: string
  matches: string
  sqliteNote: string
}

export async function testNativeColumn(driver: TestDriver, column: ColumnType): Promise<CapabilityResult> {
  const { declaration, nativeType } = column
  try {
    await driver.exec(`CREATE TABLE _test_native_type (val ${declaration})`)
  }
  catch (error) {
    if (driver.dialect === 'mysql' && /^(?:ER_PARSE_ERROR|ER_UNKNOWN_DATA_TYPE)$/.test((error as NodeJS.ErrnoException).code ?? ''))
      return { supported: false, notes: `MySQL rejects the ${declaration} column declaration.` }
    throw error
  }

  try {
    if (driver.dialect === 'sqlite') {
      await driver.exec(`INSERT INTO _test_native_type VALUES ('not a valid value')`)
      const { rows } = await driver.query('SELECT typeof(val) AS storage FROM _test_native_type')
      if (rows[0]?.storage !== 'text')
        throw new Error(`The ${declaration} affinity control did not return text`)
      return { supported: false, notes: column.sqliteNote }
    }

    const schema = driver.dialect === 'mysql' ? 'DATABASE()' : 'current_schema()'
    const { rows } = await driver.query(`
      SELECT LOWER(data_type) AS native_type FROM information_schema.columns
      WHERE table_schema = ${schema} AND table_name = '_test_native_type' AND column_name = 'val'
    `)
    const observed = rows[0]?.native_type
    if (observed !== nativeType) {
      if (nativeType === 'boolean' && observed === 'tinyint') {
        await driver.exec('INSERT INTO _test_native_type VALUES (7)')
        const { rows } = await driver.query('SELECT val FROM _test_native_type')
        if (rows[0]?.val !== 7)
          throw new Error('The TINYINT domain control did not return 7')
        return { supported: false, notes: 'MySQL declares BOOLEAN as TINYINT and stores values such as 7.' }
      }
      return { supported: false, notes: `The engine reports ${observed}, expected ${nativeType}.` }
    }

    await driver.exec(`INSERT INTO _test_native_type VALUES (${column.value})`)
    const { rows: values } = await driver.query(`SELECT ${column.matches} AS valid FROM _test_native_type`)
    const valid = values[0]?.valid
    return valid === true || valid === 1
      ? { supported: true }
      : { supported: false, notes: 'The valid value did not round-trip exactly in SQL.' }
  }
  finally {
    await driver.exec('DROP TABLE _test_native_type')
  }
}
