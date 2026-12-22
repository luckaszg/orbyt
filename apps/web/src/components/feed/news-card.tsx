"use client"

import { ArrowUpRightIcon } from "lucide-react"
import { cn } from "cn"

import { TimeAgo } from "@/components/shared/time-ago"
import { TopicBadge } from "@/components/shared/topic-badge"
import { topicColorStyle } from "@/lib/topic-color"
import type { NewsItem } from "@/lib/types"

type Props = {
  item: NewsItem
  topicName: string
  className?: string
}

/** The content of one news item, as shown in the swipe stack. */
export function NewsCard({ item, topicName, className }: Props) {
  return (
    <article
      style={topicColorStyle(topicName)}
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl bg-card text-card-foreground shadow-lg ring-1 ring-foreground/10",
        className,
      )}
    >
      <div
        aria-hidden
        className="h-24 shrink-0 bg-linear-to-br from-[oklch(0.9_0.07_var(--topic-hue))] to-[oklch(0.8_0.1_calc(var(--topic-hue)+40))] sm:h-28 dark:from-[oklch(0.35_0.08_var(--topic-hue))] dark:to-[oklch(0.28_0.1_calc(var(--topic-hue)+40))]"
      />

      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <TopicBadge name={topicName} />
          <TimeAgo iso={item.publishedAt} />
        </div>

        <h2 className="text-lg leading-snug font-semibold text-balance sm:text-xl">{item.title}</h2>

        <p className="line-clamp-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {item.summary}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-2 text-sm">
          <span className="truncate font-medium">{item.source}</span>
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            // Keep a tap on the link from starting a swipe.
            onPointerDownCapture={(e) => e.stopPropagation()}
            className="inline-flex shrink-0 items-center gap-1 rounded-md font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Read article
            <ArrowUpRightIcon className="size-4" />
          </a>
        </div>
      </div>
    </article>
  )
}
