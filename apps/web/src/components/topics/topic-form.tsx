"use client"

import { useState } from "react"
import { PlusIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useOrbyt } from "@/lib/store"
import { SUGGESTED_TOPICS } from "@/lib/suggested-topics"
import { MAX_TOPIC_LENGTH } from "@/lib/topic-name"

export function TopicForm() {
  const { topics, addTopic } = useOrbyt()
  const [value, setValue] = useState("")
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  async function submit(name: string) {
    if (busy) return
    setBusy(true)
    const result = await addTopic(name)
    setBusy(false)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError(undefined)
    setValue("")
    toast.success(`Following "${name.trim()}"`, {
      description: "News for it will show up after the next daily fetch.",
    })
  }

  const followed = new Set(topics.map((t) => t.name.toLowerCase()))
  const suggestions = SUGGESTED_TOPICS.filter((s) => !followed.has(s.toLowerCase()))

  return (
    <div className="space-y-4">
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault()
          submit(value)
        }}
      >
        <div className="flex-1 space-y-1.5">
          <label htmlFor="topic" className="sr-only">
            Topic
          </label>
          <Input
            id="topic"
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              if (error) setError(undefined)
            }}
            placeholder="e.g. docker, rust, climate tech…"
            maxLength={MAX_TOPIC_LENGTH + 10}
            autoComplete="off"
            aria-invalid={!!error}
            aria-describedby={error ? "topic-error" : undefined}
            className="h-10 text-base sm:text-sm"
          />
          {error && (
            <p id="topic-error" role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
        <Button type="submit" size="lg" disabled={busy} className="h-10 px-4">
          <PlusIcon /> Follow
        </Button>
      </form>

      {suggestions.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Suggestions</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <Button
                key={s}
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                disabled={busy}
                onClick={() => submit(s)}
              >
                <PlusIcon /> {s}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
