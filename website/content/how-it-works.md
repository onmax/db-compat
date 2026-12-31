# How It Works

db-compat tests database capabilities across different SQL drivers to help you choose the right database for your project.

## Methodology

Each capability in the matrix represents a specific SQL feature test:

1. **Raw Drivers** - Tests run directly against native database drivers (better-sqlite3, pg, mysql2, etc.)
2. **Automated Testing** - Each capability has a corresponding test function that runs SQL queries
3. **Real Databases** - Tests run against actual database instances (in-memory or Docker containers)
4. **Structured Results** - Results are stored in `packages/data/data.json` and rendered in this matrix

A gray dash means there is no test result. D1 runs locally in Miniflare and reports the workerd runtime version. The other targets report their database engine version. PlanetScale and Hyperdrive have no results because they require hosted services.

For column types, supported means that the database declares a native type with the expected value domain and that a valid value survives a SQL round trip. SQLite affinity accepts unrelated values, and MySQL's BOOLEAN alias accepts integers outside the boolean domain. These show as unsupported in the SQL types section. Session-specific coercion of malformed input is outside this test. JSON operations have their own results and can work even when the database has no native JSON column type.

## Test Categories

- **Transactions** - BEGIN, COMMIT, ROLLBACK, SAVEPOINT, batch atomicity
- **Types** - Boolean, JSON, arrays, dates, UUIDs, decimals
- **JSON** - JSON extraction, modification, array creation
- **Queries** - CTEs, window functions, RETURNING, upsert variants
- **FTS** - Full-text search and ranking
- **Constraints** - Foreign keys, CHECK, UNIQUE
- **Other** - Prepared statements, EXPLAIN

## Contributing

### Adding a New Target

1. Create driver implementation in `tests/drivers/`
2. Add target definition in `packages/data/src/index.ts`
3. Add driver to `scripts/generate.ts`
4. Run `pnpm generate` to test all capabilities

### Adding a New Capability

1. Create a test function in `tests/capabilities/`
2. Export it from the appropriate category file
3. Add capability definition in `packages/data/src/index.ts`
4. Run `pnpm generate` to update results

### Running Tests Locally

```bash
pnpm install --frozen-lockfile
pnpm generate
pnpm generate --check
```

Use x86-64 Linux, Docker Compose, and the Node and Bun versions pinned in the `matrix-data` CI job. The generator starts disposable PostgreSQL and MySQL containers using the image digests in `docker-compose.yml`.

Regenerate and commit `packages/data/data.json` when you change a probe, update an engine image digest or toolchain version, or update a database dependency in the lockfile. CI runs all nine local targets and compares their results and versions with the committed file.
