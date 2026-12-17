import { Users } from "lucide-react"

import { DashboardPlaceholder } from "@/components/shared/dashboard-placeholder"

export default function AdminUsersPage() {
  return (
    <DashboardPlaceholder
      title="Users"
      description="Account search, role management and blocking will live here once the admin API is connected."
      icon={Users}
    />
  )
}
