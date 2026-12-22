"use client"

import { Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import { TopicBadge } from "@/components/shared/topic-badge"
import { Button } from "@/components/ui/button"
import { useOrbyt } from "@/lib/store"

export function TopicList() {
  const { topics, news, decisions, removeTopic, restoreTopic } = useOrbyt()

  if (topics.length === 0) {
    return (
      <p className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
        You don&apos;t follow any topics yet. Add one above.
      </p>
    )
  }

  return (
    <ul className="divide-y rounded-xl border">
      {topics.map((topic) => {
        const items = news.filter((n) => n.topicId === topic.id)
        const left = items.filter((n) => !decisions[n.id]).length
        const saved = items.filter((n) => decisions[n.id] === "accepted").length

        return (
          <li key={topic.id} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1 space-y-1">
              <TopicBadge name={topic.name} />
              <p className="text-xs text-muted-foreground">
                {items.length} today · {left} left · {saved} saved
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Stop following ${topic.name}`}
              className="text-muted-foreground hover:text-destructive"
              onClick={() => {
                removeTopic(topic.id)
                toast(`Unfollowed "${topic.name}"`, {
                  action: { label: "Undo", onClick: () => restoreTopic(topic) },
                })
              }}
            >
              <Trash2Icon />
            </Button>
          </li>
        )
      })}
    </ul>
  )
}
