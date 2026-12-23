import type { NewsItem, Topic } from "@orbyt/db/types"

import type { Config } from "./config.ts"
import { searchNews, type Article } from "./news/sources.ts"
import type { Store } from "./store.ts"

const DAYS_BACK = 3 // stories already stored are skipped, so overlapping days is fine
const MAX_PER_TOPIC = 20

function toNewsItem(article: Article, topic: Topic, day: string): NewsItem {
  // Same topic + URL gives the same id, so re-runs don't create duplicates.
  const id = new Bun.CryptoHasher("sha256").update(`${topic.id}\n${article.url}`).digest("hex").slice(0, 24)
  return { ...article, id, topicId: topic.id, fetchedFor: day }
}

/** Fetches news for every topic. One failing topic doesn't stop the others. */
export async function runJob(
  config: Config,
  store: Store,
  search: typeof searchNews = searchNews,
): Promise<{ added: number; failed: number }> {
  // en-CA formats as YYYY-MM-DD
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: config.timezone }).format(new Date())
  let added = 0
  let failed = 0

  const topics = await store.getTopics()
  for (const topic of topics) {
    try {
      const articles = await search(topic.name, DAYS_BACK, MAX_PER_TOPIC)
      const count = await store.addNews(articles.map((article) => toNewsItem(article, topic, day)))
      added += count
      console.log(`[${topic.name}] ${articles.length} found, ${count} new`)
    } catch (error) {
      failed++
      console.error(`[${topic.name}] failed:`, error instanceof Error ? error.message : error)
    }
  }

  console.log(`Done for ${day}: ${added} new items, ${failed}/${topics.length} topics failed`)
  return { added, failed }
}
