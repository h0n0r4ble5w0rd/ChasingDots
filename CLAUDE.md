# Working on Chasing Dots

Plain HTML and JavaScript with no build step, served by GitHub Pages from `main`.

## The overhaul (2.0) is not live

- Overhaul work goes on the `overhaul` branch. Nothing from it reaches `main` until the owner says so.
- Don't run its database changes against the live Supabase project before then.
- Don't post a `notice.json` warning for it until the owner says to release.
- `preview.js` keeps any copy of this branch on its own saves and away from the database. Delete it, and its script tag, to release.
- V1 fixes still go to `main`; merge `main` into `overhaul` afterwards.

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
