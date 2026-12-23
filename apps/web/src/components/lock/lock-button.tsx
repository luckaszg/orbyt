"use client"

import { LockIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { lockSite } from "@/lib/lock-actions"

export function LockButton() {
  async function lock() {
    try {
      await lockSite()
    } catch {
      toast.error("Couldn't lock Orbyt. Please try again.")
      return
    }
    // A full page load also clears the news and topics from memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/unlock")
  }

  return (
    <Button variant="ghost" size="icon" aria-label="Lock Orbyt" title="Lock Orbyt" onClick={lock}>
      <LockIcon className="size-5" />
    </Button>
  )
}
