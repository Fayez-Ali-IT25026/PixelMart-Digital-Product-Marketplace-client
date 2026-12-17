import { Package } from "lucide-react"

import { DashboardPlaceholder } from "@/components/shared/dashboard-placeholder"

export default function AdminOrdersPage() {
  return (
    <DashboardPlaceholder
      title="Orders"
      description="Order monitoring and status handling will live here once the admin API is connected."
      icon={Package}
    />
  )
}
