import { z } from "zod"

/** Empty lines in .env (`FOO=`) count as unset. */
const optional = z.string().optional().transform((v) => v?.trim() || undefined)

const json = <T extends z.ZodType>(schema: T) =>
  optional.transform((value, ctx): z.output<T> | undefined => {
    if (value === undefined) return undefined
    let raw: unknown
    try {
      raw = JSON.parse(value)
    } catch {
      ctx.addIssue({ code: "custom", message: "must be valid JSON" })
      return z.NEVER
    }
    const parsed = schema.safeParse(raw)
    if (parsed.success) return parsed.data
    ctx.addIssue({ code: "custom", message: z.prettifyError(parsed.error) })
    return z.NEVER
  })

const envSchema = z
  .object({
    MCP_SERVER_URL: optional.pipe(z.url({ protocol: /^https?$/ }).optional()),
    MCP_SERVER_TOKEN: optional,
    MCP_SERVER_COMMAND: json(z.array(z.string()).min(1)),
    MCP_SERVER_ENV: json(z.record(z.string(), z.string())),
    MCP_TOOL: optional,
    MCP_TOOL_ARGS: json(z.record(z.string(), z.unknown())),
    CRON_SCHEDULE: optional,
    CRON_TIMEZONE: optional,
  })
  .refine((env) => Boolean(env.MCP_SERVER_URL) !== Boolean(env.MCP_SERVER_COMMAND), {
    message: "Set exactly one of MCP_SERVER_URL or MCP_SERVER_COMMAND (see README.md)",
  })

export type Config = ReturnType<typeof loadConfig>

export function loadConfig(env: Record<string, string | undefined> = process.env) {
  const parsed = envSchema.safeParse(env)
  if (!parsed.success) throw new Error(`Invalid configuration:\n${z.prettifyError(parsed.error)}`)
  const e = parsed.data
  return {
    server: {
      url: e.MCP_SERVER_URL,
      token: e.MCP_SERVER_TOKEN,
      command: e.MCP_SERVER_COMMAND,
      env: e.MCP_SERVER_ENV,
    },
    tool: e.MCP_TOOL,
    toolArgs: e.MCP_TOOL_ARGS ?? { query: "{topic} news" },
    schedule: e.CRON_SCHEDULE ?? "0 7 * * *",
    timezone: e.CRON_TIMEZONE ?? "UTC",
  }
}
