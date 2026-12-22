import {
  Client,
  StreamableHTTPClientTransport,
  type CallToolResult,
} from "@modelcontextprotocol/client"
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/client/stdio"

import type { Config } from "./config.ts"

function createTransport({ url, token, command, env }: Config["server"]) {
  if (url) {
    return new StreamableHTTPClientTransport(new URL(url), {
      authProvider: token ? { token: async () => token } : undefined,
    })
  }
  const [executable, ...args] = command!
  return new StdioClientTransport({
    command: executable!,
    args,
    env: { ...getDefaultEnvironment(), ...env },
  })
}

/** Replaces {topic} in every string of the argument template, however deeply nested. */
export function fillArgs(template: unknown, topic: string): unknown {
  if (typeof template === "string") return template.replaceAll("{topic}", () => topic)
  if (Array.isArray(template)) return template.map((v) => fillArgs(v, topic))
  if (template && typeof template === "object")
    return Object.fromEntries(Object.entries(template).map(([k, v]) => [k, fillArgs(v, topic)]))
  return template
}

export type NewsClient = {
  search: (topic: string) => Promise<CallToolResult>
  close: () => Promise<void>
}

/** Connects to the configured MCP server and checks that the configured tool exists. */
export async function connectNewsClient(config: Config): Promise<NewsClient> {
  const client = new Client(
    { name: "orbyt-worker", version: "0.1.0" },
    // "auto" also works with servers that only speak the older, initialize-based protocol.
    { versionNegotiation: { mode: "auto" } },
  )

  try {
    await client.connect(createTransport(config.server))

    const { tools } = await client.listTools()
    const tool = tools.find((t) => t.name === config.tool)
    if (!tool) {
      const available = tools
        .map((t) => `  - ${t.name} ${JSON.stringify(t.inputSchema.properties ?? {})}`)
        .join("\n")
      const problem = config.tool ? `The server has no tool "${config.tool}"` : "MCP_TOOL is not set"
      throw new Error(`${problem}. Available tools:\n${available || "  (none)"}`)
    }

    return {
      search: (topic) =>
        client.callTool({
          name: tool.name,
          arguments: fillArgs(config.toolArgs, topic) as Record<string, unknown>,
        }),
      close: () => client.close(),
    }
  } catch (error) {
    await client.close().catch(() => {})
    throw error
  }
}
