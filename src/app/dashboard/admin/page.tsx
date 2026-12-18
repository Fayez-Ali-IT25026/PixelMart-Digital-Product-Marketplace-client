import { AdminOverviewView } from "@/components/features/admin/dashboard/admin-overview-view"

// The admin layout blocks on the session check, so this route has no
// meaningful instant shell - opt out of instant-navigation validation.
export const instant = false

export default function AdminDashboardPage() {
  return <AdminOverviewView />
}
