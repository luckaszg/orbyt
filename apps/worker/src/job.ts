import type { Config } from "./config.ts"
import { connectNewsClient } from "./mcp.ts"
import { toNewsItems } from "./normalize.ts"
import type { Store } from "./store.ts"

/** Fetches news for every topic. One failing topic doesn't stop the others. */
export async function runJob(config: Config, store: Store): Promise<{ added: number; failed: number }> {
  const now = new Date()
  // en-CA formats as YYYY-MM-DD
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: config.timezone }).format(now)
  let added = 0
  let failed = 0

  const topics = await store.getTopics()
  const client = await connectNewsClient(config)
  try {
    for (const topic of topics) {
      try {
        const items = toNewsItems(await client.search(topic.name), topic, day, now)
        const count = await store.addNews(items)
        added += count
        console.log(`[${topic.name}] ${items.length} found, ${count} new`)
      } catch (error) {
        failed++
        console.error(`[${topic.name}] failed:`, error instanceof Error ? error.message : error)
      }
    }
  } finally {
    await client.close()
  }

  console.log(`Done for ${day}: ${added} new items, ${failed}/${topics.length} topics failed`)
  return { added, failed }
}
