import { BookmarkIcon, NewspaperIcon, TagsIcon, type LucideIcon } from "lucide-react"

export type NavItem = { href: string; label: string; icon: LucideIcon }

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Today", icon: NewspaperIcon },
  { href: "/saved", label: "Saved", icon: BookmarkIcon },
  { href: "/topics", label: "Topics", icon: TagsIcon },
]

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href)
}
