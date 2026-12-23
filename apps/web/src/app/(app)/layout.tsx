import { Suspense } from "react"

import { AppHeader } from "@/components/layout/app-header"
import { MobileNav } from "@/components/layout/mobile-nav"
import { Skeleton } from "@/components/ui/skeleton"
import { getFeed } from "@/lib/data"
import { OrbytProvider } from "@/lib/store"

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<AppSkeleton />}>
      <UnlockedApp>{children}</UnlockedApp>
    </Suspense>
  )
}

async function UnlockedApp({ children }: { children: React.ReactNode }) {
  const feed = await getFeed()

  return (
    <OrbytProvider feed={feed}>
      <AppHeader />
      {/* Bottom padding keeps content clear of the mobile tab bar. */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-28 sm:px-6 sm:pt-10 sm:pb-12">
        {children}
      </main>
      <MobileNav />
    </OrbytProvider>
  )
}

function AppSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="h-14 border-b" />
      <div className="mx-auto w-full max-w-5xl space-y-6 px-4 pt-6 sm:px-6 sm:pt-10">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-72 w-full" />
      </div>
    </div>
  )
}
