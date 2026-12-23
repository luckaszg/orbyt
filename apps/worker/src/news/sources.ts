import { decodeHTML } from "entities"
import { XMLParser } from "fast-xml-parser"
import { z } from "zod"

import { FEEDS } from "./feeds.ts"
import { createMatcher, searchTerms } from "./match.ts"

export type Article = {
  title: string
  url: string
  summary: string
  source: string
  publishedAt: string
}

const HN_MIN_POINTS = 5 // skips the flood of submissions hardly anyone voted for

async function get(url: string): Promise<Response> {
  const response = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; rss-reader/1.0)" },
    signal: AbortSignal.timeout(15_000),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response
}

/**
 * Drops tracking parameters, so the same story from two places has the same URL.
 * Only http(s) links are kept: these come from other sites and end up in an href.
 */
function cleanUrl(raw: string): string | undefined {
  if (!URL.canParse(raw)) return undefined
  const url = new URL(raw)
  if (url.protocol !== "https:" && url.protocol !== "http:") return undefined
  for (const key of [...url.searchParams.keys()]) if (key.startsWith("utm_")) url.searchParams.delete(key)
  return url.href
}

// --- RSS and Atom ---------------------------------------------------------------

type Node = Record<string, unknown>

const parser = new XMLParser({ ignoreAttributes: false, processEntities: false, parseTagValue: false })
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : value == null ? [] : [value])

/** Tags hold a string, or an object when they have attributes. */
function raw(value: unknown): string {
  const first = list(value)[0]
  if (typeof first === "string") return first
  return typeof first === "object" && first !== null ? raw((first as Node)["#text"]) : ""
}

const MAX_SUMMARY_LENGTH = 300

/** Some feeds put the whole article in the summary, so cut it at a word. */
function shorten(text: string): string {
  if (text.length <= MAX_SUMMARY_LENGTH) return text
  return `${text.slice(0, MAX_SUMMARY_LENGTH).replace(/\s+\S*$/, "")}…`
}

/** Feeds escape HTML inside XML, so decode, strip the tags, then decode what they contained. */
const plain = (value: unknown) =>
  decodeHTML(decodeHTML(raw(value)).replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim()

function link(entry: Node): string {
  const links = list(entry.link)
  const atom = links.find(
    (l): l is Node => typeof l === "object" && l !== null && ((l as Node)["@_rel"] ?? "alternate") === "alternate",
  )
  return decodeHTML(String(atom?.["@_href"] ?? raw(links))).trim()
}

export function parseFeed(xml: string, source: string): Article[] {
  const doc = parser.parse(xml) as { rss?: { channel?: Node }; feed?: Node; "rdf:RDF"?: Node }
  const entries = list(doc.rss?.channel?.item ?? doc.feed?.entry ?? doc["rdf:RDF"]?.item) as Node[]

  return entries.flatMap((entry) => {
    const url = cleanUrl(link(entry))
    const title = plain(entry.title)
    const published = new Date(raw(entry.pubDate ?? entry.published ?? entry["dc:date"] ?? entry.updated))
    if (!url || !title || Number.isNaN(published.getTime())) return []
    return [
      {
        title,
        url,
        // Lobsters puts only a "Comments" link here.
        summary: plain(entry.description ?? entry.summary).slice(0, 1000).replace(/^Comments$/, ""),
        source,
        publishedAt: published.toISOString(),
      },
    ]
  })
}

/** Reads every feed at once. A broken feed is logged and skipped. */
async function loadFeeds(): Promise<Article[]> {
  const results = await Promise.all(
    FEEDS.map(async ({ source, url }) => {
      try {
        return parseFeed(await (await get(url)).text(), source)
      } catch (error) {
        console.error(`Feed skipped (${source}):`, error instanceof Error ? error.message : error)
        return []
      }
    }),
  )
  const articles = results.flat()
  if (articles.length === 0) throw new Error("No RSS feed could be read")
  return articles
}

const FEED_CACHE_MS = 10 * 60 * 1000
let cached: { at: number; articles: Promise<Article[]> } | undefined

/** Feeds are the same for every topic, so download them once per run. */
function getFeedArticles(): Promise<Article[]> {
  if (!cached || Date.now() - cached.at > FEED_CACHE_MS) {
    const articles = loadFeeds()
    cached = { at: Date.now(), articles }
    articles.catch(() => (cached = undefined))
  }
  return cached.articles
}

// --- Hacker News ----------------------------------------------------------------

const hnSchema = z.object({
  hits: z.array(
    z.object({
      objectID: z.string(),
      title: z.string(),
      url: z.string().nullish(),
      points: z.number().nullish(),
      num_comments: z.number().nullish(),
      created_at: z.string(),
    }),
  ),
})

async function searchHackerNews(term: string, since: Date): Promise<Article[]> {
  const params = new URLSearchParams({
    query: term,
    tags: "story",
    hitsPerPage: "50",
    restrictSearchableAttributes: "title",
    typoTolerance: "false",
    numericFilters: `created_at_i>${Math.floor(since.getTime() / 1000)},points>=${HN_MIN_POINTS}`,
  })
  const response = await get(`https://hn.algolia.com/api/v1/search_by_date?${params}`)
  return hnSchema.parse(await response.json()).hits.map((hit) => ({
    title: hit.title,
    // Text posts such as "Ask HN" have no link of their own.
    url: (hit.url && cleanUrl(hit.url)) || `https://news.ycombinator.com/item?id=${hit.objectID}`,
    summary: `${hit.points ?? 0} points and ${hit.num_comments ?? 0} comments on Hacker News.`,
    source: "Hacker News",
    publishedAt: hit.created_at,
  }))
}

// --- Search ---------------------------------------------------------------------

/** Newest stories about `topic` from the last `days` days, without duplicates. */
export async function searchNews(topic: string, days: number, limit: number): Promise<Article[]> {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
  const settled = await Promise.allSettled([
    getFeedArticles(),
    ...searchTerms(topic).map((term) => searchHackerNews(term, since)),
  ])
  for (const s of settled) if (s.status === "rejected") console.error("Source failed:", String(s.reason))
  if (settled.every((s) => s.status === "rejected")) throw new Error("Every news source failed")

  const matches = createMatcher(topic)
  const unique = new Map<string, Article>()
  for (const article of settled.flatMap((s) => (s.status === "fulfilled" ? s.value : []))) {
    const isRecent = article.publishedAt >= since.toISOString()
    // Feeds come first, so their real summary wins over the Hacker News one.
    if (isRecent && !unique.has(article.url) && matches(`${article.title} ${article.summary}`))
      unique.set(article.url, article)
  }
  return [...unique.values()]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limit)
    .map((article) => ({ ...article, summary: shorten(article.summary) }))
}
