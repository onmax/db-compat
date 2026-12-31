# db-compat-data

Database capability compatibility data for [db0](https://github.com/unjs/db0).

## Install

```bash
npm install db-compat-data
```

## Usage

```ts
import { compatData, getCoverageV2, targets } from 'db-compat-data'

// Check if a target supports a capability
const cteSupport = compatData.sql.queries.CTE.support.libsql
console.log(cteSupport?.supported) // true

// Get all targets
console.log(targets.map(t => t.name))

// Get coverage for a target
const coverage = getCoverageV2(compatData, 'libsql')
console.log(`${coverage.percentage}% supported`)
```

A missing support entry means the target has no test result. The db0 adapter returns `undefined` for targets without results.

## License

MIT
