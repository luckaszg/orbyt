"use client"

import { useSyncExternalStore } from "react"

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" })

function relative(iso: string, now: number) {
  const diffSec = Math.round((new Date(iso).getTime() - now) / 1000)
  const abs = Math.abs(diffSec)
  if (abs < 60) return rtf.format(diffSec, "second")
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), "minute")
  if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), "hour")
  return rtf.format(Math.round(diffSec / 86400), "day")
}

// A shared clock that ticks once a minute, read through useSyncExternalStore.
let clockNow = 0
function subscribe(onChange: () => void) {
  const id = setInterval(() => {
    clockNow = Date.now()
    onChange()
  }, 60_000)
  return () => clearInterval(id)
}
function getSnapshot() {
  if (clockNow === 0) clockNow = Date.now()
  return clockNow
}
function getServerSnapshot() {
  return null
}

/**
 * Shows "3 hours ago". The current time is only read in the browser: on the server
 * (and during hydration) it shows the date in UTC, which is the same everywhere,
 * so prerendering works and there is no hydration mismatch.
 */
export function TimeAgo({ iso }: { iso: string }) {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const label =
    now === null
      ? new Date(iso).toLocaleDateString("en", { month: "short", day: "numeric", timeZone: "UTC" })
      : relative(iso, now)

  return (
    <time dateTime={iso} title={iso}>
      {label}
    </time>
  )
}
