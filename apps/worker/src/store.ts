import { rename } from "node:fs/promises"
import { join } from "node:path"

import type { NewsItem, Topic } from "../../web/src/lib/types.ts"

export type Store = {
  getTopics: () => Promise<Topic[]>
  /** Saves items that aren't stored yet and returns how many were new. */
  addNews: (items: NewsItem[]) => Promise<number>
}

/** JSON files in `dir`. TODO(backend): replace with Postgres once `@orbyt/db` exists. */
export function createFileStore(dir = join(import.meta.dir, "../data")): Store {
  const newsPath = join(dir, "news.json")
  return {
    getTopics: () => Bun.file(join(dir, "topics.json")).json(),
    async addNews(items) {
      const file = Bun.file(newsPath)
      const existing: NewsItem[] = (await file.exists()) ? await file.json() : []
      const known = new Set(existing.map((n) => n.id))
      const fresh = items.filter((n) => !known.has(n.id))
      if (fresh.length > 0) {
        // Write then rename, so a crash mid-write can't corrupt the stored news.
        await Bun.write(`${newsPath}.tmp`, JSON.stringify([...existing, ...fresh], null, 2))
        await rename(`${newsPath}.tmp`, newsPath)
      }
      return fresh.length
    },
  }
}
