import { LayoutDashboard } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"

export default function BuyerDashboardPage() {
  return (
    <DashboardPlaceholder
      title="Buyer overview"
      description="Your orders, wishlist and seller application will live here. This page is built in the next step."
      icon={LayoutDashboard}
    />
  )
}
