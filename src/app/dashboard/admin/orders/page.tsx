import { AdminOrdersView } from "@/components/features/admin/orders/admin-orders-view"

// The admin layout blocks on the session check, so this route has no
// meaningful instant shell - opt out of instant-navigation validation.
export const instant = false

export default function AdminOrdersPage() {
  return <AdminOrdersView />
}
