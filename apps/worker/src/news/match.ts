/** Names that are everyday words or are usually written another way in headlines. */
const ALIASES: Record<string, string[]> = {
  go: ["golang"],
  golang: ["golang"],
  postgres: ["postgres", "postgresql"],
  postgresql: ["postgres", "postgresql"],
  kubernetes: ["kubernetes", "k8s"],
  "next.js": ["next.js", "nextjs"],
}

/** What to look for when someone follows `topic`; a story needs to match just one of these. */
export const searchTerms = (topic: string) => ALIASES[topic.trim().toLowerCase()] ?? [topic.trim()]

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

/**
 * True when every word of a term appears as a whole word, in any order: "rust" matches
 * "Rust 1.95" but not "trust", and "AI agents" matches "An agent for AI".
 */
export function createMatcher(topic: string): (text: string) => boolean {
  const terms = searchTerms(topic).map((term) =>
    term.split(/\s+/).map((word) => {
      const singular = word.length > 3 ? word.replace(/(?<!s)s$/i, "") : word
      return new RegExp(`(?<![\\p{L}\\p{N}])${escape(singular)}s?(?![\\p{L}\\p{N}])`, "iu")
    }),
  )
  return (text) => terms.some((words) => words.every((word) => word.test(text)))
}
