# worker

Daily job that uses an MCP client to fetch the latest news for every followed topic.

Create `apps/worker/.env` first (all `.env*` files are git-ignored, never commit them):

| Variable | Meaning |
| --- | --- |
| `MCP_SERVER_URL` | Remote server (HTTP). Set this or `MCP_SERVER_COMMAND`, not both |
| `MCP_SERVER_TOKEN` | Optional bearer token for the remote server |
| `MCP_SERVER_COMMAND` | Local server (stdio), as a JSON array: `["bunx","some-news-mcp"]` |
| `MCP_SERVER_ENV` | Optional env for the local server, as a JSON object |
| `MCP_TOOL` | Tool to call per topic. Leave empty and run `bun run once` to list them |
| `MCP_TOOL_ARGS` | Tool arguments as JSON. Default `{"query":"{topic} news"}` |
| `CRON_SCHEDULE` | Default `0 7 * * *` |
| `CRON_TIMEZONE` | Default `UTC` |

```bash
bun run once           # fetch now and exit
bun run start          # stay running and fetch on CRON_SCHEDULE (default 07:00 UTC)
bun test
```

For each topic it calls `MCP_TOOL` on the server, turns the results into `NewsItem`s
(`apps/web/src/lib/types.ts`) and saves the ones it hasn't seen. The tool must return JSON
(structured content or JSON text); results in prose or markdown are reported as an error.

A run missed while the process is down is not caught up: use `bun run once`.

## Not done yet

Topics are read from `data/topics.json` and news is written to `data/news.json`. Once `@orbyt/db`
exists, replace `src/store.ts` with a Postgres version. The web app starts empty and is not connected to these files yet.
