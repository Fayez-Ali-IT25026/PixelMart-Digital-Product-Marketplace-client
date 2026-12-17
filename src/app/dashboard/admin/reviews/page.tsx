import { Star } from "lucide-react"

import { DashboardPlaceholder } from "@/components/shared/dashboard-placeholder"

export default function AdminReviewsPage() {
  return (
    <DashboardPlaceholder
      title="Reviews"
      description="Review moderation and reporting will live here once the admin API is connected."
      icon={Star}
    />
  )
}
