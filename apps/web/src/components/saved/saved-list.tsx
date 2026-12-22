"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowUpRightIcon, BookmarkIcon, BookmarkXIcon } from "lucide-react"
import { toast } from "sonner"

import { TimeAgo } from "@/components/shared/time-ago"
import { TopicBadge } from "@/components/shared/topic-badge"
import { ALL_TOPICS, TopicFilter } from "@/components/shared/topic-filter"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useOrbyt } from "@/lib/store"

export function SavedList() {
  const { topics, accepted, topicById, decide } = useOrbyt()
  const [filter, setFilter] = useState(ALL_TOPICS)

  const activeFilter = filter === ALL_TOPICS || topicById(filter) ? filter : ALL_TOPICS
  const items = activeFilter === ALL_TOPICS ? accepted : accepted.filter((n) => n.topicId === activeFilter)

  if (accepted.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed px-6 py-14 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          <BookmarkIcon className="size-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">Nothing saved yet</h2>
          <p className="max-w-xs text-sm text-muted-foreground">
            Stories you save from today&apos;s feed will be kept here.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/" />}>
          Go to today&apos;s feed
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <TopicFilter topics={topics} items={accepted} value={activeFilter} onChange={setFilter} />

      <ul className="grid gap-4 md:grid-cols-2">
        {items.map((item) => {
          const topicName = topicById(item.topicId)?.name ?? "unknown"
          return (
            <li key={item.id}>
              <Card className="h-full gap-3 px-5">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <TopicBadge name={topicName} />
                  <TimeAgo iso={item.publishedAt} />
                </div>
                <h2 className="text-base leading-snug font-semibold">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="outline-none hover:underline focus-visible:underline"
                  >
                    {item.title}
                  </a>
                </h2>
                <p className="line-clamp-3 text-muted-foreground">{item.summary}</p>
                <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                  <span className="truncate text-sm font-medium">{item.source}</span>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove "${item.title}" from saved`}
                      onClick={() => {
                        decide(item.id, "skipped")
                        toast("Removed from saved", {
                          action: { label: "Undo", onClick: () => decide(item.id, "accepted") },
                        })
                      }}
                    >
                      <BookmarkXIcon /> <span className="hidden sm:inline">Remove</span>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      nativeButton={false}
                      render={<a href={item.url} target="_blank" rel="noopener noreferrer" />}
                    >
                      Read <ArrowUpRightIcon />
                    </Button>
                  </div>
                </div>
              </Card>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
