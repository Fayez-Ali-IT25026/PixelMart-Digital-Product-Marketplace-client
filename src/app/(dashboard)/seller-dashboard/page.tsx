import { LayoutDashboard } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"

export default function SellerDashboardPage() {
  return (
    <DashboardPlaceholder
      title="Seller overview"
      description="Your store, products and payouts will live here. This page is built in the next step."
      icon={LayoutDashboard}
    />
  )
}
