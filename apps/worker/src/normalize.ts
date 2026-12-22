import type { CallToolResult } from "@modelcontextprotocol/client"

import type { NewsItem, Topic } from "../../web/src/lib/types.ts"

type Row = Record<string, unknown>

const LIST_KEYS = ["items", "articles", "results", "news", "stories", "hits", "data", "result"]

// Field names used by common news/search APIs, in order of preference.
const FIELDS = {
  title: ["title", "headline", "name"],
  url: ["url", "link", "href"],
  summary: ["summary", "description", "snippet", "excerpt", "content", "text"],
  source: ["source", "publisher", "site", "domain"],
  publishedAt: ["publishedAt", "published_at", "publishedDate", "published_date", "pubDate", "published", "date"],
}

const isRow = (v: unknown): v is Row => typeof v === "object" && v !== null && !Array.isArray(v)

/** Finds the list of articles in a payload; undefined means the shape isn't recognised. */
function findRows(payload: unknown): Row[] | undefined {
  if (Array.isArray(payload)) return payload.filter(isRow)
  if (!isRow(payload)) return undefined
  for (const key of LIST_KEYS) {
    const rows = findRows(payload[key])
    if (rows) return rows
  }
  return pick(payload, FIELDS.url) ? [payload] : undefined
}

function pick(row: Row, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = row[key]
    if (typeof value === "string" && value.trim()) return value.trim()
    // e.g. NewsAPI: source: { id, name }
    if (isRow(value) && typeof value.name === "string" && value.name.trim()) return value.name.trim()
  }
  return undefined
}

function extractRows(result: CallToolResult): Row[] {
  const text = result.content.flatMap((block) => (block.type === "text" ? [block.text] : []))
  if (result.isError) throw new Error(`Tool returned an error: ${text.join("\n").slice(0, 300)}`)

  const structured = findRows(result.structuredContent)
  if (structured) return structured

  // Servers without structured output send JSON as text: one block, or one block per item.
  const lists = text.flatMap((t) => {
    try {
      return [findRows(JSON.parse(t))]
    } catch {
      return []
    }
  })
  const found = lists.filter((rows) => rows !== undefined)
  if (found.length > 0) return found.flat()

  if (result.content.length === 0) return []
  throw new Error(`Could not find a JSON list of articles in the tool result: ${text.join("\n").slice(0, 300)}`)
}

/** Only http(s) links are kept: these come from a third party and end up in an href. */
function parseUrl(value: string | undefined): URL | undefined {
  if (!value || !URL.canParse(value)) return undefined
  const url = new URL(value)
  return url.protocol === "https:" || url.protocol === "http:" ? url : undefined
}

export function toNewsItems(result: CallToolResult, topic: Topic, day: string, now: Date): NewsItem[] {
  const items = new Map<string, NewsItem>()
  for (const row of extractRows(result)) {
    const title = pick(row, FIELDS.title)
    const url = parseUrl(pick(row, FIELDS.url))
    if (!title || !url) continue

    const published = new Date(pick(row, FIELDS.publishedAt) ?? "")
    // Same topic + URL gives the same id, so re-runs don't create duplicates.
    const id = new Bun.CryptoHasher("sha256").update(`${topic.id}\n${url.href}`).digest("hex").slice(0, 24)
    items.set(id, {
      id,
      topicId: topic.id,
      title,
      summary: pick(row, FIELDS.summary) ?? "",
      url: url.href,
      source: pick(row, FIELDS.source) ?? url.hostname.replace(/^www\./, ""),
      publishedAt: (Number.isNaN(published.getTime()) ? now : published).toISOString(),
      fetchedFor: day,
    })
  }
  return [...items.values()]
}
