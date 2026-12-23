import { expect, test } from "bun:test"

import { createMatcher } from "../src/news/match.ts"
import { parseFeed } from "../src/news/sources.ts"

test("matches whole words, plurals, multi-word topics and aliases", () => {
  const cases: [topic: string, text: string, expected: boolean][] = [
    ["rust", "Rust 1.95 is out", true],
    ["rust", "Building trust online", false],
    ["AI agents", "An agent for AI work", true],
    ["AI agents", "Travel agents strike", false],
    ["c++", "What's new in C++ 26", true],
    ["next.js", "NextJS 17 released", true],
    ["go", "Where to go this summer", false],
    ["go", "Golang generics", true],
    ["postgres", "PostgreSQL 19 beta", true],
  ]
  for (const [topic, text, expected] of cases) expect([topic, text, createMatcher(topic)(text)]).toEqual([topic, text, expected])
})

test("parses RSS: CDATA, escaped HTML, tracking parameters, unsafe links", () => {
  const xml = `<rss version="2.0"><channel><item>
    <title><![CDATA[Docker &amp; friends]]></title>
    <link>https://a.dev/1?id=2&amp;utm_source=rss</link>
    <description>&lt;p&gt;It&amp;#8217;s &lt;b&gt;new&lt;/b&gt;&lt;/p&gt;</description>
    <pubDate>Tue, 22 Dec 2026 07:30:00 GMT</pubDate>
  </item><item><title>No date</title><link>https://a.dev/2</link></item>
  <item><title>Unsafe</title><link>javascript:alert(1)</link><pubDate>Tue, 22 Dec 2026 07:30:00 GMT</pubDate></item></channel></rss>`
  expect(parseFeed(xml, "A")).toEqual([
    { title: "Docker & friends", url: "https://a.dev/1?id=2", summary: "It’s new", source: "A", publishedAt: "2026-12-22T07:30:00.000Z" },
  ])
})

test("parses Atom: picks the article link and typed titles", () => {
  const xml = `<feed xmlns="http://www.w3.org/2005/Atom"><entry>
    <title type="html">Rust &amp;amp; you</title>
    <link rel="self" href="https://a.dev/self"/><link rel="alternate" href="https://a.dev/post"/>
    <published>2026-12-22T07:30:00Z</published><summary>Hi</summary>
  </entry></feed>`
  expect(parseFeed(xml, "A")[0]).toMatchObject({ title: "Rust & you", url: "https://a.dev/post", summary: "Hi" })
})
