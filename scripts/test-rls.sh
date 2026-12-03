#!/usr/bin/env bash
# Runs the SQL RLS tests in tests/rls/*_test.sql.
#
#   RLS_TEST_DATABASE_URL=postgres://... pnpm test:rls # against a db where migrations are already applied
#                                                 (e.g. after `supabase db reset`; CI does this)
#   pnpm test:rls                                 # uses the local Supabase db if it is running,
#                                                 # otherwise a throwaway plain Postgres (needs
#                                                 # initdb/pg_ctl on PATH) with a Supabase shim
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TEST_DIR="$ROOT/tests/rls"
MIGRATIONS="$ROOT/supabase/migrations"
LOCAL_SUPABASE_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres"
TMP_PG=""

cleanup() {
  if [[ -n "$TMP_PG" ]]; then
    pg_ctl -D "$TMP_PG/data" -m immediate stop >/dev/null 2>&1 || true
    rm -rf "$TMP_PG"
  fi
}
trap cleanup EXIT

PSQL=(psql -X -q -v ON_ERROR_STOP=1 --set=client_min_messages=notice)

if [[ -n "${RLS_TEST_DATABASE_URL:-}" ]]; then
  DB="$RLS_TEST_DATABASE_URL"
  if [[ "$DB" == *supabase.co* || "$DB" == *pooler.supabase.com* ]]; then
    echo "Refusing to run RLS tests against a hosted Supabase project. Use a local or CI database." >&2
    exit 1
  fi
elif pg_isready -q -d "$LOCAL_SUPABASE_URL" 2>/dev/null; then
  DB="$LOCAL_SUPABASE_URL"
  echo "Using local Supabase db (make sure you ran: supabase db reset)"
else
  command -v initdb >/dev/null || { echo "No RLS_TEST_DATABASE_URL, no local Supabase, and no initdb on PATH." >&2; exit 1; }
  TMP_PG="$(mktemp -d "${TMPDIR:-/tmp}/circles-rls.XXXXXX")"
  PORT="${RLS_PG_PORT:-54399}"
  echo "Starting throwaway Postgres on port $PORT"
  initdb -D "$TMP_PG/data" -U postgres --auth=trust >/dev/null
  pg_ctl -D "$TMP_PG/data" -o "-p $PORT -k $TMP_PG -c listen_addresses=''" -l "$TMP_PG/log" -w start >/dev/null
  DB="postgresql://postgres@/postgres?host=$TMP_PG&port=$PORT"
  "${PSQL[@]}" -d "$DB" -f "$TEST_DIR/local-supabase-shim.sql"
  for f in "$MIGRATIONS"/*.sql; do
    "${PSQL[@]}" -d "$DB" -f "$f"
  done
  if [[ -f "$ROOT/supabase/seed.sql" ]]; then
    "${PSQL[@]}" -d "$DB" -f "$ROOT/supabase/seed.sql"
  fi
fi

failed=0
for t in "$TEST_DIR"/*_test.sql; do
  echo "# $(basename "$t")"
  if ! out="$("${PSQL[@]}" -d "$DB" -f "$t" 2>&1)"; then
    failed=1
  fi
  echo "$out" | sed -E 's/^psql:[^ ]+ NOTICE: +/  /; s/^NOTICE: +/  /'
done

if [[ $failed -ne 0 ]]; then
  echo "RLS tests FAILED" >&2
  exit 1
fi
echo "RLS tests passed"
