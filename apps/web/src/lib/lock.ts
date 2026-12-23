import "server-only"

import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto"
import { db, schema } from "@orbyt/db"
import { and, eq, gt, lt, sql } from "drizzle-orm"
import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation"
import { cache } from "react"

const { unlockSession } = schema

const COOKIE = "orbyt_unlock"
const UNLOCKED_FOR_MS = 30 * 24 * 60 * 60 * 1000
const MIN_PASSWORD_LENGTH = 12

/** The configured password, or null when it is missing or too short. The site then stays locked. */
function getPassword(): string | null {
  const password = process.env.ORBYT_PASSWORD ?? ""
  return password.length >= MIN_PASSWORD_LENGTH ? password : null
}

export const isPasswordConfigured = () => getPassword() !== null

/** Keyed with the password, so changing the password locks every browser again. */
const hashToken = (token: string, password: string) =>
  createHmac("sha256", password).update(token).digest("hex")

/** Whether this browser has entered the password. Checked once per request. */
export const isUnlocked = cache(async (): Promise<boolean> => {
  const token = (await cookies()).get(COOKIE)?.value
  const password = getPassword()
  if (!token || !password) return false
  const rows = await db
    .select({ expiresAt: unlockSession.expiresAt })
    .from(unlockSession)
    .where(and(eq(unlockSession.tokenHash, hashToken(token, password)), gt(unlockSession.expiresAt, sql`now()`)))
  return rows.length > 0
})

/** Call this before every read or write; sends locked browsers to the password page. */
export async function requireUnlocked(): Promise<void> {
  if (!(await isUnlocked())) redirect("/unlock")
}

// Wrong guesses are counted for everyone together, because a visitor's address can be faked.
// Browsers that are already unlocked are not affected.
const MAX_FAILURES = 10
const FAILURE_WINDOW_MS = 60_000
let failures: number[] = []

export type UnlockResult = "ok" | "wrong" | "throttled" | "not-configured"

export async function unlock(attempt: string): Promise<UnlockResult> {
  const password = getPassword()
  if (!password) return "not-configured"

  const now = Date.now()
  failures = failures.filter((at) => now - at < FAILURE_WINDOW_MS)
  if (failures.length >= MAX_FAILURES) return "throttled"

  // Hash both sides: timingSafeEqual needs equal lengths, and this hides the real one.
  const digest = (text: string) => createHash("sha256").update(text).digest()
  if (!timingSafeEqual(digest(attempt), digest(password))) {
    failures.push(now)
    return "wrong"
  }

  const token = randomBytes(32).toString("base64url")
  const expires = new Date(now + UNLOCKED_FOR_MS)
  await db.delete(unlockSession).where(lt(unlockSession.expiresAt, sql`now()`))
  await db.insert(unlockSession).values({ tokenHash: hashToken(token, password), expiresAt: expires })

  const isHttps = (await headers()).get("x-forwarded-proto")?.split(",")[0]?.trim() === "https"
  ;(await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps, // plain http://localhost would drop a secure cookie in some browsers
    path: "/",
    expires,
  })
  return "ok"
}

/** Locks this browser and makes its cookie useless. */
export async function lock(): Promise<void> {
  const jar = await cookies()
  const token = jar.get(COOKIE)?.value
  const password = getPassword()
  if (token && password)
    await db.delete(unlockSession).where(eq(unlockSession.tokenHash, hashToken(token, password)))
  jar.delete(COOKIE)
}
