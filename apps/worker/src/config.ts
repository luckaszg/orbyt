export type Config = { schedule: string; timezone: string }

export function loadConfig(env: Record<string, string | undefined> = process.env): Config {
  return {
    schedule: env.CRON_SCHEDULE?.trim() || "0 7 * * *",
    timezone: env.CRON_TIMEZONE?.trim() || "UTC",
  }
}
