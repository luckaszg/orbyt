import { cn } from "cn"

import { topicColorStyle } from "@/lib/topic-color"

/** Small pill with a colored dot, tinted from the topic name. */
export function TopicBadge({ name, className }: { name: string; className?: string }) {
  return (
    <span
      style={topicColorStyle(name)}
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium",
        "bg-[oklch(0.95_0.04_var(--topic-hue))] text-[oklch(0.4_0.12_var(--topic-hue))]",
        "dark:bg-[oklch(0.3_0.06_var(--topic-hue))] dark:text-[oklch(0.88_0.08_var(--topic-hue))]",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {name}
    </span>
  )
}
