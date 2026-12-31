import type { CapabilityCategory, CapabilityDefinition, TargetDefinition } from './types'

export const targets: TargetDefinition[] = [
  // SQLite
  { id: 'better-sqlite3', name: 'better-sqlite3', dialect: 'sqlite', driver: 'better-sqlite3' },
  { id: 'libsql', name: 'libSQL', dialect: 'sqlite', driver: '@libsql/client' },
  { id: 'bun-sqlite', name: 'Bun SQLite', dialect: 'sqlite', driver: 'bun:sqlite' },
  { id: 'node-sqlite', name: 'Node SQLite', dialect: 'sqlite', driver: 'node:sqlite' },
  { id: 'sqlite3', name: 'sqlite3', dialect: 'sqlite', driver: 'sqlite3' },
  { id: 'cloudflare-d1', name: 'Cloudflare D1 (local Miniflare)', dialect: 'sqlite', driver: 'D1' },
  // PostgreSQL
  { id: 'pglite', name: 'PGlite', dialect: 'postgresql', driver: '@electric-sql/pglite' },
  { id: 'postgresql', name: 'PostgreSQL', dialect: 'postgresql', driver: 'pg' },
  { id: 'hyperdrive-postgresql', name: 'Hyperdrive PostgreSQL', dialect: 'postgresql', driver: 'pg+hyperdrive' },
  // MySQL
  { id: 'mysql2', name: 'MySQL', dialect: 'mysql', driver: 'mysql2' },
  { id: 'planetscale', name: 'PlanetScale', dialect: 'mysql', driver: '@planetscale/database' },
  { id: 'hyperdrive-mysql', name: 'Hyperdrive MySQL', dialect: 'mysql', driver: 'mysql2+hyperdrive' },
]

export const capabilities: CapabilityDefinition[] = [
  // Transactions
  { id: 'BEGIN', category: 'transactions', description: 'Explicit transaction start' },
  { id: 'COMMIT', category: 'transactions', description: 'Commit transaction' },
  { id: 'ROLLBACK', category: 'transactions', description: 'Rollback transaction' },
  { id: 'SAVEPOINT', category: 'transactions', description: 'Transaction savepoints' },
  { id: 'batch_atomicity', category: 'transactions', description: 'Atomic batch execution' },
  // Types
  { id: 'type_boolean', category: 'types', description: 'Boolean type support' },
  { id: 'type_json', category: 'types', description: 'JSON/JSONB column type' },
  { id: 'type_array', category: 'types', description: 'Array column type' },
  { id: 'type_date', category: 'types', description: 'DATE type' },
  { id: 'type_timestamp', category: 'types', description: 'TIMESTAMP type' },
  { id: 'type_uuid', category: 'types', description: 'UUID type' },
  { id: 'type_bigint', category: 'types', description: 'BIGINT type' },
  { id: 'type_decimal', category: 'types', description: 'DECIMAL/NUMERIC type' },
  // JSON
  { id: 'JSON_EXTRACT', category: 'json', description: 'Extract JSON values' },
  { id: 'JSON_SET', category: 'json', description: 'Modify JSON values' },
  { id: 'JSON_ARRAY', category: 'json', description: 'Create JSON arrays' },
  { id: 'jsonb_operators', category: 'json', description: 'JSONB operators' },
  // Queries
  { id: 'RETURNING', category: 'queries', description: 'RETURNING clause' },
  { id: 'UPSERT_on_conflict', category: 'queries', description: 'ON CONFLICT clause' },
  { id: 'UPSERT_on_duplicate', category: 'queries', description: 'ON DUPLICATE KEY (MySQL)' },
  { id: 'UPSERT_replace', category: 'queries', description: 'REPLACE INTO (SQLite)' },
  { id: 'CTE', category: 'queries', description: 'Common Table Expressions (WITH)' },
  { id: 'CTE_recursive', category: 'queries', description: 'Recursive CTEs (WITH RECURSIVE)' },
  { id: 'window_functions', category: 'queries', description: 'Window functions' },
  { id: 'LIMIT_OFFSET', category: 'queries', description: 'LIMIT and OFFSET' },
  { id: 'subqueries', category: 'queries', description: 'Subqueries' },
  // FTS
  { id: 'FTS_basic', category: 'fts', description: 'Full-text search' },
  { id: 'FTS_ranking', category: 'fts', description: 'FTS ranking/scoring' },
  // Constraints
  { id: 'foreign_keys', category: 'constraints', description: 'Foreign key constraints' },
  { id: 'CHECK_constraint', category: 'constraints', description: 'CHECK constraints' },
  { id: 'UNIQUE_constraint', category: 'constraints', description: 'UNIQUE constraints' },
  // Other
  { id: 'prepared_statements', category: 'other', description: 'Prepared statements' },
  { id: 'EXPLAIN', category: 'other', description: 'Query explain/analysis' },
]

export const sqlCategories: CapabilityCategory[] = ['transactions', 'types', 'json', 'queries', 'fts', 'constraints', 'other']
