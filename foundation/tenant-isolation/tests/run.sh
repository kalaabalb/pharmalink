#!/bin/sh
set -eu

echo "Waiting for PostgreSQL..."
until pg_isready -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" -d "$PGDATABASE" >/dev/null 2>&1; do
  sleep 1
done

exec psql -X -v ON_ERROR_STOP=1 -f /tests/tenant-isolation.sql
