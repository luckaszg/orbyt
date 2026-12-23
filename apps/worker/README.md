# worker

Daily job that finds the latest news for every followed topic and stores it in Postgres. It needs
no account or API key.

For each topic it searches Hacker News and picks matching stories from the RSS feeds in
`src/news/feeds.ts`. Edit that list to add or remove sites.

Create `apps/worker/.env` first (git-ignored, never commit it):

| Variable | Meaning |
| --- | --- |
| `DATABASE_URL` | Postgres connection string |
| `CRON_SCHEDULE` | Optional, default `0 7 * * *` |
| `CRON_TIMEZONE` | Optional, default `UTC` |

```bash
bun run once           # fetch now and exit
bun run start          # stay running and fetch on CRON_SCHEDULE
bun test
```

A run missed while the process is down is not caught up: use `bun run once`.
