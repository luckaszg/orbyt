import Link from "next/link"
import { BookmarkIcon, PartyPopperIcon, SparklesIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

type Props =
  | { kind: "no-topics" }
  | { kind: "done"; otherPending: number; onShowAll: () => void }

export function FeedEmptyState(props: Props) {
  if (props.kind === "no-topics") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed px-6 py-14 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          <SparklesIcon className="size-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">Follow your first topic</h2>
          <p className="max-w-xs text-sm text-muted-foreground">
            Add something you care about, like <em>docker</em> or <em>rust</em>, and fresh news will
            show up here every day.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/topics" />}>Add a topic</Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed px-6 py-14 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
        <PartyPopperIcon className="size-6" />
      </div>
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">You&apos;re all caught up</h2>
        <p className="max-w-xs text-sm text-muted-foreground">
          {props.otherPending > 0
            ? `${props.otherPending} more ${props.otherPending === 1 ? "item is" : "items are"} waiting in your other topics.`
            : "New stories will arrive with tomorrow's fetch."}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {props.otherPending > 0 && <Button onClick={props.onShowAll}>Show all topics</Button>}
        <Button variant="outline" nativeButton={false} render={<Link href="/saved" />}>
          <BookmarkIcon /> View saved
        </Button>
      </div>
    </div>
  )
}
