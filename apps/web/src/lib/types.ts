/**
 * Domain types shared by the UI.
 *
 * These mirror what the backend (worker + DB) is expected to produce.
 * Once `packages/db` exists, you can move these there and import them
 * from both apps so the contract stays in one place.
 */

export type Topic = {
  id: string
  /** What the user typed, e.g. "docker". This is what the MCP client searches for. */
  name: string
  createdAt: string // ISO date
}

export type NewsItem = {
  id: string
  topicId: string
  title: string
  summary: string
  url: string
  source: string
  publishedAt: string // ISO date
  /** Day the worker fetched it (YYYY-MM-DD). The feed shows one day at a time. */
  fetchedFor: string
}

export type Decision = "accepted" | "skipped"

/** Map of newsItemId → decision. Items without an entry are still pending. */
export type Decisions = Record<string, Decision>
