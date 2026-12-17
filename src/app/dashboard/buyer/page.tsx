import { LayoutDashboard } from "lucide-react"

import { DashboardPlaceholder } from "@/components/shared/dashboard-placeholder"

export default function BuyerDashboardPage() {
  return (
    <DashboardPlaceholder
      title="Buyer overview"
      description="Your orders and wishlist will live here. This page is built in the next step."
      icon={LayoutDashboard}
    />
  )
}
