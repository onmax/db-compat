#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${POSTGRESQL_URL:-}" && -z "${MYSQL_URL:-}" ]]; then
  project="db-compat-$$"
  trap 'docker compose -p "$project" down -v' EXIT
  docker compose -p "$project" up -d --wait postgres mysql
  export POSTGRESQL_URL="postgres://postgres:postgres@$(docker compose -p "$project" port postgres 5432)/test"
  export MYSQL_URL="mysql://root:mysql@$(docker compose -p "$project" port mysql 3306)/test"
fi

pnpm exec tsx scripts/generate.ts "$@"
