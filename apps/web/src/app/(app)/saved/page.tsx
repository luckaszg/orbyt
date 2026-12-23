import type { Metadata } from "next"

import { PageHeader } from "@/components/layout/page-header"
import { SavedList } from "@/components/saved/saved-list"

export const metadata: Metadata = { title: "Saved" }

export default function SavedPage() {
  return (
    <>
      <PageHeader title="Saved" description="Stories you chose to keep." />
      <SavedList />
    </>
  )
}
