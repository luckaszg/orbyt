import { afterEach, beforeEach, expect, test } from "bun:test"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { loadConfig } from "../src/config.ts"
import { runJob } from "../src/job.ts"
import { fillArgs } from "../src/mcp.ts"
import { toNewsItems } from "../src/normalize.ts"
import { createFileStore } from "../src/store.ts"

const env = {
  MCP_SERVER_COMMAND: JSON.stringify([process.execPath, join(import.meta.dir, "fake-server.ts")]),
  MCP_TOOL: "search_news",
}
const topic = (name: string) => ({ id: `t-${name}`, name, createdAt: "2026-12-01T10:00:00Z" })

let dir: string
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "orbyt-worker-"))
})
afterEach(() => rm(dir, { recursive: true }))

test("fetches each topic over MCP, survives a failing one, and doesn't duplicate on re-run", async () => {
  await Bun.write(join(dir, "topics.json"), JSON.stringify([topic("broken"), topic("docker")]))
  const store = createFileStore(dir)

  expect(await runJob(loadConfig(env), store)).toEqual({ added: 1, failed: 1 })
  expect(await runJob(loadConfig(env), store)).toEqual({ added: 0, failed: 1 })

  const news = await Bun.file(join(dir, "news.json")).json()
  expect(news).toHaveLength(1)
  expect(news[0]).toMatchObject({
    topicId: "t-docker",
    title: "Story about docker news",
    summary: "A summary",
    url: "https://www.example.com/docker%20news",
    source: "example.com",
    publishedAt: "2026-12-22T07:30:00.000Z",
  })
})

test("an unknown tool fails and lists the available ones", async () => {
  await Bun.write(join(dir, "topics.json"), "[]")
  const run = runJob(loadConfig({ ...env, MCP_TOOL: "nope" }), createFileStore(dir))
  await expect(run).rejects.toThrow("search_news")
})

test("reads structured content and one-item-per-block text", () => {
  const row = { title: "T", url: "https://a.dev/1", source: { name: "A" } }
  const now = new Date("2026-12-22T00:00:00Z")
  const parse = (result: Parameters<typeof toNewsItems>[0]) =>
    toNewsItems(result, topic("x"), "2026-12-22", now)

  expect(parse({ content: [], structuredContent: { result: [row] } })[0]?.source).toBe("A")
  const blocks = [row, { ...row, url: "https://a.dev/2" }].map((r) => ({
    type: "text" as const,
    text: JSON.stringify(r),
  }))
  expect(parse({ content: blocks })).toHaveLength(2)
  expect(() => parse({ content: [{ type: "text", text: "just prose" }] })).toThrow("JSON list")
})

test("config needs exactly one server, and args are filled recursively", () => {
  expect(() => loadConfig({})).toThrow("exactly one")
  expect(() => loadConfig({ ...env, MCP_SERVER_URL: "https://a.dev/mcp" })).toThrow("exactly one")
  expect(fillArgs({ q: ["{topic} news"], n: 5 }, "c$&")).toEqual({ q: ["c$& news"], n: 5 })
})
