import { Cron } from "croner"

import { loadConfig } from "./config.ts"
import { runJob } from "./job.ts"
import { createFileStore } from "./store.ts"

async function main() {
  const config = loadConfig()
  const store = createFileStore()

  if (process.argv.includes("--once")) {
    const { failed } = await runJob(config, store)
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
      await runJob(config, store)
    },
  )
  console.log(`Scheduled "${config.schedule}" (${config.timezone}). Next run: ${job.nextRun()?.toISOString()}`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
