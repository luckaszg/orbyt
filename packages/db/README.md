# @orbyt/db

Postgres schema, connection and shared types, used by `apps/web` and `apps/worker`.

- `src/schema.ts`: tables (Drizzle).
- `src/types.ts`: the domain types the UI and the worker use.
- `migrations/`: generated SQL. Commit it, don't edit it by hand.

After changing the schema, run from the repo root:

```bash
bun run db:generate   # write a migration
bun run db:migrate    # apply it
```

Needs `DATABASE_URL` in `packages/db/.env`.
