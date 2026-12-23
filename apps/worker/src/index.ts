import { Cron } from "croner"

import { loadConfig } from "./config.ts"
import { runJob } from "./job.ts"
import { dbStore } from "./store.ts"

async function main() {
  const config = loadConfig()

  if (process.argv.includes("--once")) {
    const { failed } = await runJob(config, dbStore)
    if (failed > 0) process.exitCode = 1
    return
  }

  const job = new Cron(
    config.schedule,
    {
      timezone: config.timezone,
      protect: true, // skip a tick if the previous run is still going
      catch: (error) => console.error("Run failed:", error instanceof Error ? error.message : error),
    },
    async () => {
      await runJob(config, dbStore)
    },
  )
  console.log(`Scheduled "${config.schedule}" (${config.timezone}). Next run: ${job.nextRun()?.toISOString()}`)
}

main()
  // A one-off run must exit on its own instead of waiting for idle database connections.
  .then(() => process.argv.includes("--once") && process.exit())
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
