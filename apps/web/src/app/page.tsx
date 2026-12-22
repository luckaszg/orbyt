import { NewsFeed } from "@/components/feed/news-feed"
import { PageHeader } from "@/components/layout/page-header"

export default function TodayPage() {
  return (
    <>
      <PageHeader title="Today" description="Fresh stories from the topics you follow." />
      <NewsFeed />
    </>
  )
}
