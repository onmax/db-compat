import type { CapabilityTest } from '../../types'
import { testNativeColumn } from './test-native-column'

const maxBigInt = '9223372036854775807'

export const capability: CapabilityTest = {
  id: 'type_bigint',
  category: 'types',
  description: 'BIGINT type',
  async test(driver) {
    const native = await testNativeColumn(driver, {
      declaration: 'BIGINT',
      nativeType: 'bigint',
      value: maxBigInt,
      matches: `val = ${maxBigInt}`,
      sqliteNote: 'The declaration accepts arbitrary text. SQLite can store 64-bit integers without enforcing the BIGINT domain.',
    })
    if (!native.supported)
      return native

    await driver.exec('CREATE TABLE _test_bigint (val BIGINT)')
    try {
      await driver.exec(`INSERT INTO _test_bigint (val) VALUES (${maxBigInt})`)
      const textType = driver.dialect === 'mysql' ? 'CHAR' : 'TEXT'
      const { rows } = await driver.query(`SELECT CAST(val AS ${textType}) AS val FROM _test_bigint`)
      if (rows[0]?.val !== maxBigInt)
        return { supported: false, notes: 'The engine did not store the exact 64-bit integer' }

      try {
        const { rows } = await driver.query('SELECT val FROM _test_bigint')
        const value = rows[0]?.val
        const loss = typeof value === 'number' && String(value) !== maxBigInt
        return { supported: true, notes: loss ? 'Exact in SQL. The default driver read loses precision above 2^53.' : `The default driver returns a ${typeof value}.` }
      }
      catch (error) {
        if (!(error instanceof RangeError))
          throw error
        return { supported: true, notes: 'Exact in SQL. The default driver read throws for a value above 2^53.' }
      }
    }
    catch (error) {
      return { supported: false, error: (error as Error).message }
    }
    finally {
      await driver.exec('DROP TABLE _test_bigint')
    }
  },
}
