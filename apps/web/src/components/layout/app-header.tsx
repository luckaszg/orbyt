"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { OrbitIcon } from "lucide-react"
import { cn } from "cn"

import { LockButton } from "@/components/lock/lock-button"
import { useOrbyt } from "@/lib/store"

import { NAV_ITEMS, isActive } from "./nav-items"
import { ThemeToggle } from "./theme-toggle"

export function AppHeader() {
  const pathname = usePathname()
  const { pending, accepted } = useOrbyt()
  const badge: Record<string, number> = { "/": pending.length, "/saved": accepted.length }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <OrbitIcon className="size-5" aria-hidden />
          Orbyt
        </Link>

        {/* Desktop / tablet navigation. Phones use the bottom bar instead. */}
        <nav aria-label="Main" className="hidden items-center gap-1 sm:flex">
          {NAV_ITEMS.map(({ href, label }) => {
            const active = isActive(pathname, href)
            const count = badge[href]
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors",
                  active
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
              >
                {label}
                {count ? (
                  <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground tabular-nums">
                    {count}
                  </span>
                ) : null}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <LockButton />
        </div>
      </div>
    </header>
  )
}
