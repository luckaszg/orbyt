# web

The Orbyt site (Next.js). Everything is behind one password, like a locked computer.

Create `apps/web/.env.local` (git-ignored, never commit it):

| Variable | Meaning |
| --- | --- |
| `DATABASE_URL` | Postgres connection string |
| `ORBYT_PASSWORD` | Unlocks the site; at least 12 characters. Avoid `$` and `#`, which have a special meaning in env files |

- Without a valid `ORBYT_PASSWORD` the site stays locked.
- A browser stays unlocked for 30 days, or until you press the lock button.
- Changing the password and restarting locks every browser again.
- After 10 wrong attempts in a minute, unlocking is paused for everyone for up to a minute.
- On a public server, use HTTPS. Over plain HTTP the password can be read on the way.

Run `bun run dev` from the repo root and open http://localhost:3000.
