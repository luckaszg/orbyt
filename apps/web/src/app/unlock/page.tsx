import { Suspense } from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { LockIcon } from "lucide-react"

import { UnlockForm } from "@/components/lock/unlock-form"
import { Skeleton } from "@/components/ui/skeleton"
import { isPasswordConfigured, isUnlocked } from "@/lib/lock"

export const metadata: Metadata = { title: "Locked", robots: { index: false, follow: false } }

export default function UnlockPage() {
  return (
    <main className="mx-auto flex w-full max-w-xs flex-1 flex-col items-center justify-center gap-6 px-4 py-14 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-muted">
        <LockIcon className="size-6" aria-hidden />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">Orbyt is locked</h1>
      <Suspense fallback={<Skeleton className="h-22 w-full" />}>
        <Unlock />
      </Suspense>
    </main>
  )
}

async function Unlock() {
  if (await isUnlocked()) redirect("/")

  if (!isPasswordConfigured()) {
    return (
      <p className="rounded-xl border border-dashed px-4 py-6 text-sm text-muted-foreground">
        No password is set up yet. Set <code>ORBYT_PASSWORD</code> to at least 12 characters and
        restart the app.
      </p>
    )
  }
  return <UnlockForm />
}
