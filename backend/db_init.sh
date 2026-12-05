#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SQL_FILE="$SCRIPT_DIR/../database/migrations/init.sql"

# Database selection
DB_NAME="eneba"

if [[ "${1:-}" == "test" ]]; then
    DB_NAME="enebaunittestdb"
elif [[ -n "${1:-}" ]]; then
    echo "Usage: $0 [test]"
    exit 1
fi

export PGHOST="${PGHOST:-localhost}"
export PGPORT="${PGPORT:-5432}"
export PGUSER="${PGUSER:-postgres}"
export PGDATABASE="${PGDATABASE:-postgres}"

echo "Initializing database: $DB_NAME"

psql -v ON_ERROR_STOP=1 \
    -v "db_name=$DB_NAME" \
    -f "$SQL_FILE"

echo "Done."
