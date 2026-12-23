import "server-only"

import { db, schema, type Decisions, type NewsItem, type Topic } from "@orbyt/db"
import { and, asc, eq, isNotNull, or, sql } from "drizzle-orm"

import { requireUnlocked } from "./lock"

const { decision, newsItem, topic } = schema

export type Feed = { topics: Topic[]; news: NewsItem[]; decisions: Decisions }

/** Everything the app shows: followed topics, each topic's latest day of news, and saved stories. */
export async function getFeed(): Promise<Feed> {
  await requireUnlocked()

  const latestDay = sql`(select max(latest.fetched_for) from ${newsItem} latest where latest.topic_id = ${topic.id})`
  const [topics, rows] = await Promise.all([
    db
      .select({ id: topic.id, name: topic.name })
      .from(topic)
      .where(isNotNull(topic.followedAt))
      .orderBy(asc(topic.followedAt)),
    db
      .select({ item: newsItem, decision: decision.value })
      .from(topic)
      .innerJoin(newsItem, eq(newsItem.topicId, topic.id))
      .leftJoin(decision, eq(decision.newsItemId, newsItem.id))
      .where(
        and(
          isNotNull(topic.followedAt),
          or(eq(newsItem.fetchedFor, latestDay), eq(decision.value, "accepted")),
        ),
      ),
  ])

  return {
    topics,
    news: rows.map(({ item }) => ({ ...item, publishedAt: item.publishedAt.toISOString() })),
    decisions: Object.fromEntries(rows.flatMap((r) => (r.decision ? [[r.item.id, r.decision]] : []))),
  }
}
