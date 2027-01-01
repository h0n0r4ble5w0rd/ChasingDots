# Working on Chasing Dots

Plain HTML and JavaScript with no build step, served by GitHub Pages from `main`.

## Version numbers

The owner set this on January 1, 2027. Every change goes into the live game; nothing is held back on another branch unless the owner asks. The number players see (`ver` in `notes.js`) is four parts:

- `X.0.0.0`: a build state. 2.0 is the depth and progression the game has now.
- `0.X.0.0`: a major update. Many small and medium changes that readjust much of the game, or more usually the large monthly update.
- `0.0.X.0`: a medium update, planned weekly. Changes some of how the game works without remaking it.
- `0.0.0.X`: a small tweak. Bug fixes, slight UI changes, things not done properly before, small rebalancing.

A release raises one part and zeroes the parts after it.

## Database changes

Editing `setup.sql`, `versus.sql`, `legacy.sql` or `cloud-saves.sql` changes nothing on the live database. Apply the change there, then compare the live functions, columns and constraints with a fresh local database built from these files. (2.0 went out with an older copy of two of them.)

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
