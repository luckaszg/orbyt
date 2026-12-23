"use client"

import { useCallback, useEffect, useState } from "react"
import { AnimatePresence } from "motion/react"
import { toast } from "sonner"

import { ALL_TOPICS, TopicFilter } from "@/components/shared/topic-filter"
import { useOrbyt } from "@/lib/store"
import type { Decision } from "@/lib/types"

import { DecisionButtons } from "./decision-buttons"
import { FeedEmptyState } from "./feed-empty-state"
import { FeedStats } from "./feed-stats"
import { SwipeCard } from "./swipe-card"

/** How many cards are rendered in the stack (the top one plus the ones peeking behind). */
const STACK_SIZE = 3

export function NewsFeed() {
  const { topics, today, pending, decisions, topicById, decide, undo, lastDecidedId } = useOrbyt()
  const [filter, setFilter] = useState(ALL_TOPICS)
  // Tells the card that is leaving which way to fly out.
  const [exitDirection, setExitDirection] = useState<Decision>()

  // If the selected topic was removed, fall back to "All".
  const activeFilter = filter === ALL_TOPICS || topicById(filter) ? filter : ALL_TOPICS
  const visible = activeFilter === ALL_TOPICS ? pending : pending.filter((n) => n.topicId === activeFilter)
  const current = visible[0]

  const saved = today.filter((n) => decisions[n.id] === "accepted").length
  const skipped = today.filter((n) => decisions[n.id] === "skipped").length

  const handleUndo = useCallback(
    (id: string | undefined = lastDecidedId) => {
      if (!id) return
      setExitDirection(undefined)
      undo(id)
    },
    [lastDecidedId, undo],
  )

  const handleDecide = useCallback(
    (decision: Decision) => {
      if (!current) return
      const id = current.id
      setExitDirection(decision)
      decide(id, decision)
      toast(decision === "accepted" ? "Saved" : "Skipped", {
        description: current.title,
        action: { label: "Undo", onClick: () => handleUndo(id) },
        duration: 3000,
      })
    },
    [current, decide, handleUndo],
  )

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target as HTMLElement | null
      if (target?.closest("input, textarea, select, [contenteditable=true], [role=dialog]")) return

      if (e.key === "ArrowRight") handleDecide("accepted")
      else if (e.key === "ArrowLeft") handleDecide("skipped")
      else if (e.key.toLowerCase() === "z") handleUndo()
      else if (e.key.toLowerCase() === "o" && current)
        window.open(current.url, "_blank", "noopener,noreferrer")
      else return
      e.preventDefault()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [handleDecide, handleUndo, current])

  if (topics.length === 0) return <FeedEmptyState kind="no-topics" />

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="flex min-w-0 flex-col gap-6">
        <TopicFilter topics={topics} items={pending} value={activeFilter} onChange={setFilter} />

        {current ? (
          <div className="mx-auto flex w-full max-w-md flex-col gap-6">
            <p className="text-center text-sm text-muted-foreground" aria-live="polite">
              {visible.length} {visible.length === 1 ? "story" : "stories"} left
              <span className="hidden sm:inline"> · swipe or use the arrow keys</span>
            </p>

            {/* Extra bottom space leaves room for the cards peeking behind. */}
            <div className="relative h-[min(30rem,62svh)] min-h-96 pb-7">
              <div className="relative h-full">
                <AnimatePresence custom={exitDirection} initial={false}>
                  {visible
                    .slice(0, STACK_SIZE)
                    .map((item, depth) => (
                      <SwipeCard
                        key={item.id}
                        item={item}
                        topicName={topicById(item.topicId)?.name ?? "unknown"}
                        depth={depth}
                        onDecide={handleDecide}
                      />
                    ))
                    .reverse()}
                </AnimatePresence>
              </div>
            </div>

            <DecisionButtons
              onSkip={() => handleDecide("skipped")}
              onAccept={() => handleDecide("accepted")}
              onUndo={lastDecidedId ? () => handleUndo() : undefined}
              openUrl={current.url}
            />
          </div>
        ) : (
          <div className="mx-auto w-full max-w-md">
            <FeedEmptyState
              kind="done"
              otherPending={pending.length}
              onShowAll={() => setFilter(ALL_TOPICS)}
            />
            {lastDecidedId && (
              <div className="mt-6">
                <DecisionButtons
                  onSkip={() => {}}
                  onAccept={() => {}}
                  onUndo={() => handleUndo()}
                  disabled
                />
              </div>
            )}
          </div>
        )}
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-24">
          <FeedStats remaining={pending.length} saved={saved} skipped={skipped} />
        </div>
      </aside>
    </div>
  )
}
