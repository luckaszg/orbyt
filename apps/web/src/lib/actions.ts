"use server"

import { db, schema } from "@orbyt/db"
import { eq } from "drizzle-orm"
import { z } from "zod"

import { getFeed, type Feed } from "./data"
import { requireUnlocked } from "./lock"
import { parseTopicName } from "./topic-name"

// Server actions are public endpoints: each one checks the lock and its own input.

const { decision, topic } = schema

/** Follows a topic and returns the refreshed feed, since the topic may already have news. */
export async function followTopic(
  rawName: string,
): Promise<{ ok: true; feed: Feed } | { ok: false; error: string }> {
  await requireUnlocked()
  const parsed = parseTopicName(z.string().parse(rawName))
  if (!parsed.ok) return parsed

  const key = parsed.name.toLowerCase()
  await db
    .insert(topic)
    .values({ name: parsed.name, key })
    .onConflictDoUpdate({ target: topic.key, set: { followedAt: new Date() } })

  return { ok: true, feed: await getFeed() }
}

export async function unfollowTopic(topicId: string): Promise<void> {
  await requireUnlocked()
  await db.update(topic).set({ followedAt: null }).where(eq(topic.id, z.uuid().parse(topicId)))
}

/** Records a decision; null makes the story pending again. */
export async function saveDecision(newsId: string, value: "accepted" | "skipped" | null): Promise<void> {
  await requireUnlocked()
  const newsItemId = z.string().max(64).parse(newsId)
  const parsed = z.enum(["accepted", "skipped"]).nullable().parse(value)

  if (parsed === null) {
    await db.delete(decision).where(eq(decision.newsItemId, newsItemId))
    return
  }
  await db
    .insert(decision)
    .values({ newsItemId, value: parsed })
    .onConflictDoUpdate({
      target: decision.newsItemId,
      set: { value: parsed, decidedAt: new Date() },
    })
}
