import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

type Props = {
  remaining: number
  saved: number
  skipped: number
}

const SHORTCUTS: [string, string][] = [
  ["→", "Save"],
  ["←", "Skip"],
  ["O", "Open article"],
  ["Z", "Undo"],
]

/** Desktop-only side panel: today's progress and keyboard shortcuts. */
export function FeedStats({ remaining, saved, skipped }: Props) {
  const total = remaining + saved + skipped
  const done = total === 0 ? 0 : Math.round(((saved + skipped) / total) * 100)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Today</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Reviewed</span>
            <span className="tabular-nums">{done}%</span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={done}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Reviewed today"
          >
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${done}%` }} />
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-2 text-center">
          {[
            ["Left", remaining],
            ["Saved", saved],
            ["Skipped", skipped],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg bg-muted/60 py-2">
              <dd className="text-lg font-semibold tabular-nums">{value}</dd>
              <dt className="text-xs text-muted-foreground">{label}</dt>
            </div>
          ))}
        </dl>

        <Separator />

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Keyboard shortcuts</p>
          <ul className="space-y-1.5 text-sm">
            {SHORTCUTS.map(([key, label]) => (
              <li key={key} className="flex items-center justify-between">
                <span>{label}</span>
                <kbd className="min-w-6 rounded border bg-muted px-1.5 text-center font-mono text-xs">
                  {key}
                </kbd>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
