import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"

import * as schema from "./schema"

function createDb() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw new Error("DATABASE_URL is not set")
  const pool = new Pool({ connectionString })
  // Without a listener, a dropped idle connection would crash the process.
  pool.on("error", (error) => console.error("Postgres connection error:", error.message))
  return drizzle(pool, { schema })
}

// Next.js reloads modules in development; reuse one pool instead of leaking connections.
const globalForDb = globalThis as { orbytDb?: ReturnType<typeof createDb> }
export const db = (globalForDb.orbytDb ??= createDb())

export { schema }
export * from "./types"
