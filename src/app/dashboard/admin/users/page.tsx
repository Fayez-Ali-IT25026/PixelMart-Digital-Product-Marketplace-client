import { AdminUsersView } from "@/components/features/admin/users/admin-users-view"

// The admin layout blocks on the session check, so this route has no
// meaningful instant shell - opt out of instant-navigation validation.
export const instant = false

export default function AdminUsersPage() {
  return <AdminUsersView />
}
