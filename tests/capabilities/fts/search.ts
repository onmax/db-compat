import type { TestDriver } from '../../drivers/types'

export function searchStatements(driver: TestDriver, table: string): { create: string, matches: string, score: string, order: 'ASC' | 'DESC' } {
  switch (driver.dialect) {
    case 'sqlite':
      return {
        create: `CREATE VIRTUAL TABLE ${table} USING fts5(content)`,
        matches: `${table} MATCH 'hello'`,
        score: `bm25(${table})`,
        order: 'ASC',
      }
    case 'postgresql':
      return {
        create: `CREATE TABLE ${table} (content TEXT)`,
        matches: 'to_tsvector(\'english\', content) @@ to_tsquery(\'hello\')',
        score: 'ts_rank(to_tsvector(\'english\', content), to_tsquery(\'hello\'))',
        order: 'DESC',
      }
    case 'mysql':
      return {
        create: `CREATE TABLE ${table} (content TEXT, FULLTEXT(content)) ENGINE=InnoDB`,
        matches: 'MATCH(content) AGAINST(\'hello\')',
        score: 'MATCH(content) AGAINST(\'hello\')',
        order: 'DESC',
      }
  }
}
