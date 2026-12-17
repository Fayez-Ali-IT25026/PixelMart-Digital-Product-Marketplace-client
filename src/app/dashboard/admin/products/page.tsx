import { Boxes } from "lucide-react"

import { DashboardPlaceholder } from "@/components/shared/dashboard-placeholder"

export default function AdminProductsPage() {
  return (
    <DashboardPlaceholder
      title="Products"
      description="Marketplace listings and product moderation will live here once the admin API is connected."
      icon={Boxes}
    />
  )
}
