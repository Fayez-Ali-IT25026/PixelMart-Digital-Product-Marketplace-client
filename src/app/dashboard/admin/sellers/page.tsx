import { Store } from "lucide-react"

import { DashboardPlaceholder } from "@/components/shared/dashboard-placeholder"

export default function AdminSellersPage() {
  return (
    <DashboardPlaceholder
      title="Seller Applications"
      description="Seller applications and approvals will live here once the admin API is connected."
      icon={Store}
    />
  )
}
