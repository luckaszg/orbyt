import { expect, test } from "bun:test"
import type { NewsItem, Topic } from "@orbyt/db/types"

import { loadConfig } from "../src/config.ts"
import { runJob } from "../src/job.ts"
import type { Store } from "../src/store.ts"

function memoryStore(topics: Topic[]): Store & { news: Map<string, NewsItem> } {
  const news = new Map<string, NewsItem>()
  return {
    news,
    getTopics: async () => topics,
    async addNews(items) {
      const before = news.size
      for (const item of items) if (!news.has(item.id)) news.set(item.id, item)
      return news.size - before
    },
  }
}

const search = async (topic: string) => {
  if (topic === "broken") throw new Error("every source is down")
  return [
    {
      title: `Story about ${topic}`,
      url: "https://example.com/story",
      summary: "A summary",
      source: "Example",
      publishedAt: "2026-12-22T07:30:00.000Z",
    },
  ]
}

test("stores news per topic, survives a failing one, and doesn't duplicate on re-run", async () => {
  const store = memoryStore(["broken", "docker", "rust"].map((name) => ({ id: `t-${name}`, name })))
  const config = loadConfig({})

  expect(await runJob(config, store, search)).toEqual({ added: 2, failed: 1 })
  expect(await runJob(config, store, search)).toEqual({ added: 0, failed: 1 })
  expect([...store.news.values()].map((n) => [n.topicId, n.title])).toEqual([
    ["t-docker", "Story about docker"],
    ["t-rust", "Story about rust"],
  ])
})

test("uses the default schedule when settings are missing or empty", () => {
  expect(loadConfig({ CRON_SCHEDULE: "" })).toEqual({ schedule: "0 7 * * *", timezone: "UTC" })
  expect(loadConfig({ CRON_SCHEDULE: "0 9 * * *", CRON_TIMEZONE: "Europe/Madrid" })).toEqual({
    schedule: "0 9 * * *",
    timezone: "Europe/Madrid",
  })
})
