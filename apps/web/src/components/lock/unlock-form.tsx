"use client"

import { useActionState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { unlockSite } from "@/lib/lock-actions"

export function UnlockForm() {
  const [error, action, pending] = useActionState(unlockSite, null)

  return (
    <form action={action} className="flex w-full flex-col gap-3">
      <label htmlFor="password" className="sr-only">
        Password
      </label>
      <Input
        id="password"
        name="password"
        type="password"
        placeholder="Password"
        autoComplete="current-password"
        autoFocus
        required
        aria-invalid={!!error}
        aria-describedby={error ? "password-error" : undefined}
        className="h-10 text-center"
      />
      {error && (
        <p id="password-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="h-10" disabled={pending}>
        {pending ? "Unlocking…" : "Unlock"}
      </Button>
    </form>
  )
}
