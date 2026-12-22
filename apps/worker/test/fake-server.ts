import { McpServer } from "@modelcontextprotocol/server"
import { serveStdio } from "@modelcontextprotocol/server/stdio"
import { z } from "zod"

/** Minimal stdio MCP server with canned results, for tests and local runs. */
serveStdio(() => {
  const server = new McpServer({ name: "fake-news", version: "1.0.0" })
  server.registerTool(
    "search_news",
    { description: "Search news", inputSchema: z.object({ query: z.string() }) },
    async ({ query }) => {
      if (query.startsWith("broken")) throw new Error("upstream down")
      const articles = [
        {
          title: `Story about ${query}`,
          link: `https://www.example.com/${encodeURIComponent(query)}`,
          description: "A summary",
          pubDate: "Tue, 22 Dec 2026 07:30:00 GMT",
        },
        { title: "Bad link", link: "javascript:alert(1)" },
      ]
      return { content: [{ type: "text", text: JSON.stringify({ articles }) }] }
    },
  )
  return server
})
