"use server"

import { redirect } from "next/navigation"

import { lock, unlock, type UnlockResult } from "./lock"

const ERRORS: Record<Exclude<UnlockResult, "ok">, string> = {
  wrong: "Wrong password.",
  throttled: "Too many wrong attempts. Wait a minute and try again.",
  "not-configured": "No password is set up yet.",
}

export async function unlockSite(_previous: string | null, form: FormData): Promise<string | null> {
  const attempt = form.get("password")
  const result = await unlock(typeof attempt === "string" ? attempt : "")
  if (result !== "ok") return ERRORS[result]
  redirect("/")
}

export async function lockSite(): Promise<void> {
  await lock()
}
