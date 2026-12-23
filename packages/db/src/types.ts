/** Domain types shared by the web app and the worker. */

export type Topic = {
  id: string
  /** What the user typed, e.g. "docker". This is what the worker searches for. */
  name: string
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
