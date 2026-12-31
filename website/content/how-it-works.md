# How It Works

db-compat tests database capabilities across different SQL drivers to help you choose the right database for your project.

## Methodology

Each capability in the matrix represents a specific SQL feature test:

1. **Raw Drivers** - Tests run directly against native database drivers (better-sqlite3, pg, mysql2, etc.)
2. **Automated Testing** - Each capability has a corresponding test function that runs SQL queries
3. **Real Databases** - Tests run against actual database instances (in-memory or Docker containers)
4. **Structured Results** - A complete local run generates `packages/data/data.json` with the driver and engine versions. CI regenerates it and compares every byte.

D1 runs against the local Miniflare binding. The two Hyperdrive targets and PlanetScale have no published results because they need live services. A gray dash marks a cell with no test result.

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
2. Add target definition in `packages/data/src/catalog.ts`
3. Add driver to `scripts/generate.ts`
4. Run `pnpm generate` to test all capabilities

### Adding a New Capability

1. Create a test function in `tests/capabilities/`
2. Export it from the appropriate category file
3. Add capability definition in `packages/data/src/catalog.ts`
4. Run `pnpm generate` to update results

### Running Tests Locally

```bash
pnpm install
pnpm generate
```

Use Node 22.22.2, Bun 1.3.13 and Docker Compose to reproduce the checked-in snapshot. The generator starts disposable PostgreSQL and MySQL instances with random local ports. Set both `POSTGRESQL_URL` and `MYSQL_URL` to use existing disposable databases. Run `pnpm generate --check` to verify the checked-in snapshot without writing it.
