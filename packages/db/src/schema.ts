import {
  date,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"

const timestamptz = (name: string) => timestamp(name, { withTimezone: true })

/** Browsers that have entered the password. Only a keyed hash of the cookie is stored. */
export const unlockSession = pgTable("unlock_session", {
  tokenHash: text("token_hash").primaryKey(),
  expiresAt: timestamptz("expires_at").notNull(),
})

export const topic = pgTable("topic", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  /** Lowercased name: "Docker" and "docker" are the same topic. */
  key: text("key").notNull().unique(),
  /** Null once unfollowed. The row stays, so following again brings back its saved stories. */
  followedAt: timestamptz("followed_at").defaultNow(),
})

export const newsItem = pgTable(
  "news_item",
  {
    /** Hash of topic + URL, so fetching the same story twice doesn't duplicate it. */
    id: text("id").primaryKey(),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => topic.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    url: text("url").notNull(),
    source: text("source").notNull(),
    publishedAt: timestamptz("published_at").notNull(),
    fetchedFor: date("fetched_for", { mode: "string" }).notNull(),
  },
  (t) => [index("news_item_topic_day_idx").on(t.topicId, t.fetchedFor)],
)

export const decisionValue = pgEnum("decision_value", ["accepted", "skipped"])

/** What you did with a story. No row means it is still pending. */
export const decision = pgTable("decision", {
  newsItemId: text("news_item_id")
    .primaryKey()
    .references(() => newsItem.id, { onDelete: "cascade" }),
  value: decisionValue("value").notNull(),
  decidedAt: timestamptz("decided_at").notNull().defaultNow(),
})
