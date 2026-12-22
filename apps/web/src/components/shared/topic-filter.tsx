"use client"

import { cn } from "cn"

import type { NewsItem, Topic } from "@/lib/types"

export const ALL_TOPICS = "all"

type Props = {
  topics: Topic[]
  /** Items used to compute the count shown on each chip. */
  items: NewsItem[]
  value: string
  onChange: (value: string) => void
}

/** Horizontally scrollable chips: "All" plus one per topic, each with a count. */
export function TopicFilter({ topics, items, value, onChange }: Props) {
  const counts = new Map<string, number>()
  for (const item of items) counts.set(item.topicId, (counts.get(item.topicId) ?? 0) + 1)

  const options = [
    { id: ALL_TOPICS, label: "All", count: items.length },
    ...topics.map((t) => ({ id: t.id, label: t.name, count: counts.get(t.id) ?? 0 })),
  ]

  return (
    <div
      role="radiogroup"
      aria-label="Filter by topic"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
    >
      {options.map((opt) => {
        const active = opt.id === value
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.id)}
            className={cn(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {opt.label}
            <span
              className={cn(
                "rounded-full px-1.5 text-xs tabular-nums",
                active ? "bg-primary-foreground/20" : "bg-muted",
              )}
            >
              {opt.count}
            </span>
          </button>
        )
      })}
    </div>
  )
}
