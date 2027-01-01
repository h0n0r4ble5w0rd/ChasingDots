#!/usr/bin/env bash
# Run before every push:  bash tests/run.sh
# Needs Node with Playwright, and PostgreSQL's server programs. Nothing touches the real Supabase project.
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=$(dirname "$(command -v pg_ctl || ls -d /usr/lib/postgresql/*/bin/pg_ctl | tail -1)")
DIR=$(mktemp -d)
AS=()
if [ "$(id -u)" = 0 ]; then chown postgres "$DIR"; AS=(runuser -u postgres --); fi
stop() { "${AS[@]}" "$BIN/pg_ctl" -D "$DIR/db" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DIR"; }
trap stop EXIT
"${AS[@]}" "$BIN/initdb" -D "$DIR/db" -A trust -U postgres >/dev/null
"${AS[@]}" "$BIN/pg_ctl" -D "$DIR/db" -w -l "$DIR/log" -o "-k $DIR -c listen_addresses=''" start >/dev/null
export PGHOST="$DIR" PGUSER=postgres PGDATABASE=postgres PGOPTIONS='-c client_min_messages=warning'
sql() { psql -X -q -v ON_ERROR_STOP=1 "$@" >/dev/null; }
sql -f tests/stubs.sql
# each run twice: the owner has to be able to run them again safely
sql -f cloud-saves.sql
sql -f cloud-saves.sql
psql -X -q -t -v ON_ERROR_STOP=1 -f tests/cloud.sql | grep -v '^\s*$'
sql -f setup.sql
sql -f setup.sql
psql -X -q -t -v ON_ERROR_STOP=1 -f tests/board.sql | grep -v '^\s*$'
sql -f legacy.sql
sql -f legacy.sql
sql -f versus.sql
sql -f versus.sql
psql -X -q -t -v ON_ERROR_STOP=1 -f tests/versus.sql | grep -v '^\s*$'
node tests/load.cjs
node tests/scoring.cjs
node tests/switching.cjs
node tests/maintenance.cjs
node tests/juniors.cjs
node tests/tutorials.cjs
node tests/unlocks.cjs
node tests/endgame.cjs
node tests/tempest.cjs
node tests/reports.cjs
node tests/keys.cjs
node tests/look.cjs
node tests/aims.cjs
node tests/rig.cjs
node tests/coaches.cjs
node tests/sighting.cjs
node tests/paths.cjs
node tests/finals.cjs
node tests/sound.cjs
node tests/cloud.cjs
node tests/legacy.cjs
node tests/teams.cjs
node tests/doubleduty.cjs
node tests/sim.cjs
node tests/versus.cjs
