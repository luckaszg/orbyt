import { db, schema, type NewsItem, type Topic } from "@orbyt/db"
import { isNotNull } from "drizzle-orm"

const { newsItem, topic } = schema

export type Store = {
  getTopics: () => Promise<Topic[]>
  /** Saves items that aren't stored yet and returns how many were new. */
  addNews: (items: NewsItem[]) => Promise<number>
}

export const dbStore: Store = {
  async getTopics() {
    return db.select({ id: topic.id, name: topic.name }).from(topic).where(isNotNull(topic.followedAt))
  },
  async addNews(items) {
    if (items.length === 0) return 0
    const added = await db
      .insert(newsItem)
      .values(items.map((n) => ({ ...n, publishedAt: new Date(n.publishedAt) })))
      .onConflictDoNothing()
      .returning({ id: newsItem.id })
    return added.length
  },
}
