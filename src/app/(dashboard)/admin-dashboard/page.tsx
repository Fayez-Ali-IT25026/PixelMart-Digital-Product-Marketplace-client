import { LayoutDashboard } from "lucide-react"

import { DashboardPlaceholder } from "@/components/dashboard/dashboard-placeholder"

export default function AdminDashboardPage() {
  return (
    <DashboardPlaceholder
      title="Admin overview"
      description="Users, seller applications and platform management will live here. This page is built in the next step."
      icon={LayoutDashboard}
    />
  )
}
