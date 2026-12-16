import { LayoutDashboard } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"

export default function SellerDashboardPage() {
  return (
    <DashboardPlaceholder
      title="Overview"
      description="Your seller overview is coming next - products, sales and earnings will appear here."
      icon={LayoutDashboard}
    />
  )
}
