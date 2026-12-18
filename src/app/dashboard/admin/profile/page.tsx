import { AdminProfileView } from "@/components/features/admin/profile/admin-profile-view"

// The admin layout blocks on the session check, so this route has no
// meaningful instant shell - opt out of instant-navigation validation.
export const instant = false

export default function AdminProfilePage() {
  return <AdminProfileView />
}
