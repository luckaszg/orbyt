import type { Metadata } from "next"

import { PageHeader } from "@/components/layout/page-header"
import { TopicForm } from "@/components/topics/topic-form"
import { TopicList } from "@/components/topics/topic-list"

export const metadata: Metadata = { title: "Topics" }

export default function TopicsPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Topics"
        description="Orbyt fetches the latest news for each topic once a day."
      />
      <div className="space-y-8">
        <TopicForm />
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground">Following</h2>
          <TopicList />
        </section>
      </div>
    </div>
  )
}
