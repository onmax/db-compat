# db-compat-data

Database capability compatibility data for [db0](https://github.com/unjs/db0).

## Install

Build the package from the root of a db-compat checkout.

```bash
pnpm install --frozen-lockfile
pnpm --filter db-compat-data build
npm pack ./packages/data
```

In your project, install the tarball using the path to the file that `npm pack` printed.

```bash
npm install /path/to/db-compat/db-compat-data-0.0.1.tgz
```

## Usage

```ts
import { compatData, getCoverageV2, targets } from 'db-compat-data'

// Check if a target supports a capability
const cteSupport = compatData.sql.queries.CTE.support.libsql
console.log(cteSupport.supported) // true

// Get all targets
console.log(targets.map(t => t.name))

// Get coverage for a target
const coverage = getCoverageV2(compatData, 'libsql')
console.log(`${coverage.percentage}% supported`)
```

## License

MIT
