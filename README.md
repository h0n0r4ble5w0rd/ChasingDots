# Chasing Dots

A browser game about a rifle marksmanship career. It is plain HTML and JavaScript with no build step.

## Put it online with GitHub Pages

In this repository, open Settings, then Pages. Under "Build and deployment", set Source to "Deploy from a branch", choose `main` and `/ (root)`, and save. The game appears at `https://<your-username>.github.io/<repository-name>/` after a few minutes.

## Turn on the online leaderboard

The game works without this. Until `config.js` is filled in, the online part is hidden.

1. Create a project at supabase.com.
2. In the project's SQL editor, paste all of `setup.sql` and run it.
3. Open the Authentication sign-in providers page and turn on anonymous sign-ins.
4. Copy the Project URL and the publishable key (it starts with `sb_publishable_`) into `config.js`, and commit.

The publishable key is designed to be public. The rules in `setup.sql` let anyone read the board and let each player change only their own row. Never commit a secret key.

### Player clubs and update warnings

These use more tables at the end of `setup.sql`. If your project was set up before they existed, paste the whole file into the SQL editor again and run it. Running it again is safe.

To warn players about an update, open the Table editor, choose `notices`, and insert a row with a `message`. Add a time in `due` if you know it. Joined players see it within a minute if they have the game open. It stays up for a week unless you change `expires`.

When you publish a new version, change the number in `version.json`. Joined players who still have the old game open are asked to reload.

## Turn on cloud saves

Players make a username and password, and their career follows them between devices.

1. In the project's SQL editor, paste all of `cloud-saves.sql` and run it. Running it again is safe.
2. Under Authentication, Sign In / Providers, Email: keep the provider on and turn **off** "Confirm email". The game makes up an address from the username and sends no mail, so a confirmation could never arrive.

There is no password reset by email. To set a new password for someone, run this in the SQL editor with their username and the new password:

```sql
update auth.users set encrypted_password = extensions.crypt('new-password', extensions.gen_salt('bf'))
where email = 'player.username@h0n0r4ble5w0rd.github.io';
```

Every upload is kept as a new version, so a player can go back to an earlier one from the Cloud saves screen.

Signed in players are put on the leaderboard by themselves, and can leave from the Leaderboard screen. This needs the end of `setup.sql`, which moves a player's earlier visitor entry and club to their account.

## Things to know

- Scores are sent by each player's own browser, so someone who edits their game can post a false score. You can delete rows in the Supabase table editor.
- Supabase pauses free projects after about a week without enough activity. Resume it from the Supabase dashboard.
- Anyone who plays can join without an email address. To limit automated sign-ups, Supabase recommends turning on CAPTCHA protection, which this game does not support yet.
- Careers are saved in the browser, and online too once a player signs in to cloud saves. Without an account, a career stays on the device it was made on.
