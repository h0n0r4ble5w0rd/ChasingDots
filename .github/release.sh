#!/usr/bin/env bash
# Releases 2.0 by bringing `overhaul` into `main`. Run by .github/workflows/release.yml.
# Safe to run again and again: it does nothing before the release time, and nothing to the code once released.
# REHEARSAL=1 does every step but the last: the result goes to a throwaway branch, and main is left alone.
set -euo pipefail
{ # read as one block: the files underneath change while this runs
cd "$(dirname "$0")/.."
RELEASE=202701010700   # UTC. 11 PM Pacific on December 31: the game is closed until midnight while the update goes in
GIVEUP=202701010830    # how long one run waits for the database before leaving it to the next one
REHEARSAL=${REHEARSAL:-}
git fetch -q origin main overhaul

if git cat-file -e origin/main:versus.js 2>/dev/null; then echo "2.0 is already on main"; exit 0; fi
if [ -z "$REHEARSAL" ] && [ "$(date -u +%Y%m%d%H%M)" -lt "$RELEASE" ]; then echo "Not before $RELEASE UTC"; exit 0; fi

# the database job (in Supabase) has to have run first: board_legacy is the last thing it makes
url=$(sed -n "s/^ *url:'\([^']*\)'.*/\1/p" config.js)
key=$(sed -n "s/^ *key:'\([^']*\)'.*/\1/p" config.js)
has() { curl -sf -o /dev/null -H "apikey: $key" "$url/rest/v1/$1?select=*&limit=1"; }
has board || { echo "Can't reach the database at all"; exit 1; }
ready() { local r=0; for t in board_legacy club_perks; do has "$t" || { echo "database: $t isn't there yet"; r=1; }; done; return $r; }
if [ -n "$REHEARSAL" ]; then ready || true
else
 # its job may not have run yet: wait here for it, rather than hope that the next scheduled run starts on time
 until ready; do
  [ "$(date -u +%Y%m%d%H%M)" -ge "$GIVEUP" ] && { echo "Holding the release until the database is ready"; exit 1; }
  sleep 60
 done
fi

git config user.name 'Chasing Dots release'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git checkout -q -B release-build origin/main
git merge -q --no-ff --no-commit origin/overhaul
# the overhaul kept itself away from real saves with preview.js. Releasing means removing it
git rm -qf preview.js
sed -i '/<script src="preview.js"><\/script>/d' index.html
printf '{}\n' > notice.json
if grep -rq 'preview\.js' index.html; then echo "preview.js is still loaded"; exit 1; fi

# the database ran the SQL as it was when the job was scheduled. The page must not expect anything newer
[ "$(cat setup.sql versus.sql legacy.sql | md5sum | cut -c1-32)" = "$(cat .github/release-sql.md5)" ] || { echo "The SQL changed after the database job was scheduled"; exit 1; }
bash tests/run.sh
git add index.html notice.json
git commit -qm "Release 2.0: the overhaul"
if [ -n "$REHEARSAL" ]; then git push -qf origin HEAD:release-rehearsal-result; echo "Rehearsal passed"
else git push -q origin HEAD:main; echo "Released"; fi
exit 0
}
