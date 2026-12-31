import type { CapabilityTest } from '../../types'
import { asText, testColumn } from './test-column'

export const capability: CapabilityTest = {
  id: 'type_bigint',
  category: 'types',
  description: 'BIGINT type',
  async test(driver) {
    try {
      if (driver.dialect !== 'sqlite')
        return { supported: await testColumn(driver, 'BIGINT', '9223372036854775807', asText(driver), '9223372036854775807') }

      await driver.exec('CREATE TABLE _test_bigint (val BIGINT)')
      await driver.exec('INSERT INTO _test_bigint (val) VALUES (9223372036854775807)')
      const result = await driver.query('SELECT CAST(val AS TEXT) AS actual, typeof(val) AS storage FROM _test_bigint')
      await driver.exec('DROP TABLE _test_bigint')
      return { supported: result.rows[0]?.actual === '9223372036854775807' && result.rows[0]?.storage === 'integer' }
    }
    catch (error) {
      try {
        await driver.exec('DROP TABLE _test_bigint')
      }
      catch {}
      return { supported: false, error: (error as Error).message }
    }
  },
}
