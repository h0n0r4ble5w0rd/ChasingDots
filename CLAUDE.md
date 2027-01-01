# Working on Chasing Dots

Plain HTML and JavaScript with no build step, served by GitHub Pages from `main`.

## 2.0 releases itself

Players get in at midnight Pacific going into January 1, 2027 (08:00 UTC). The game is closed for the hour before (see below), and the update goes in during that hour with nobody around:

1. A job `chasingdots-2-0` in the Supabase database runs `setup.sql`, `versus.sql` and `legacy.sql`. It is booked by running `.github/release-job.sql` (which holds a copy of all three) once in the SQL editor. Auto mode blocked Claude from booking it on December 29, so check `select jobname, active from cron.job;` before counting on it.
2. `.github/workflows/release.yml` on `main` merges `overhaul` into `main`, removes `preview.js`, runs the tests and publishes. It waits for that job's tables, so if the job still runs at 08:00 UTC the release is just a quarter of an hour after midnight, with the game still closed until it arrives.

The owner asked for this release date on December 29. Until then:

- Overhaul work goes on the `overhaul` branch. Nothing from it reaches `main` by hand before then.
- `preview.js` keeps any copy of that branch on its own saves and away from the database. The release removes it.
- Don't run its database changes against the live Supabase project by hand, and don't post a `notice.json` warning for it.
- After changing `setup.sql`, `versus.sql` or `legacy.sql`, rebuild the copies inside `.github/release-job.sql`, have it run again, and update `.github/release-sql.md5` on both branches. The tests fail until the last is done.
- After a V1 fix on `main`, merge `main` into `overhaul` the same day. A merge conflict stops the release.
- To call it off: delete `.github/workflows/release.yml` from `main`, and run `select cron.unschedule('chasingdots-2-0');`.

Once 2.0 is out, delete this section.

## Closing for an update

`maintenance.json` names the next release: `{"release":"<ISO time it opens>","version":"<version.json v it brings>"}`, or `{}`. `maintenance.js` warns players for three hours, closes the game for the hour before that time, and opens it once that version is up (or after two more hours, so a failed release locks nobody out). To announce an update this way, push that file to `main` more than four hours ahead, and put the update in during the closed hour.

## Warn players before changing the game

The owner wants players warned as soon as they ask for an update, before the work starts.

1. Write `notice.json` and push only that change to `main`:
   `{"id":"<today's date and a number>","message":"An update is being built. Your career is saved.","until":"<ISO time two days ahead>"}`
2. Do the work.
3. With the release, set `notice.json` back to `{}` and change the number in `version.json`.

Players who joined the leaderboard see the message within about a minute of Pages publishing it.

## Keep in mind

- The save lives in localStorage under `innerten.career`. Old saves must keep loading, and every new save field must come back out of `tidy()` in `career.js`.
- The save is read at the very end of `career.js`, after everything it uses exists. Keep it there, and test a change by opening the page with an old save already stored (calling `tidy()` after the page has loaded misses startup errors).
- Never put a Supabase secret or service_role key in the repository.

## Saves must not break

- Run `bash tests/run.sh` before every push. It loads a save from each past version and plays two devices against `cloud-saves.sql`.
- When the save gains or changes a field, add a save from the version before the change to `tests/saves/`. Never edit the ones already there.
- With each release, set `BUILD` in `cloud.js` to match `version.json`. It only ever goes up: it is what stops an old page writing over a newer career.
- Never change `ACCOUNT_DOMAIN` in `cloud.js`, or everyone's account stops working.
- `cloud-saves.sql` must stay safe to run again, and must never drop or rewrite saved data.
