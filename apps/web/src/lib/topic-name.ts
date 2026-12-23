export const MAX_TOPIC_LENGTH = 40

/** Shared by the form (instant feedback) and the server action (the check that counts). */
export function parseTopicName(raw: string): { ok: true; name: string } | { ok: false; error: string } {
  const name = raw.trim().replace(/\s+/g, " ")
  if (!name) return { ok: false, error: "Type a topic first." }
  if (name.length > MAX_TOPIC_LENGTH)
    return { ok: false, error: `Keep it under ${MAX_TOPIC_LENGTH} characters.` }
  return { ok: true, name }
}
