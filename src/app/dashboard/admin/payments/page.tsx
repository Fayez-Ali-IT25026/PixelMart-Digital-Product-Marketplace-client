import { AdminPaymentsView } from "@/components/features/admin/payments/admin-payments-view"

// The admin layout blocks on the session check, so this route has no
// meaningful instant shell - opt out of instant-navigation validation.
export const instant = false

export default function AdminPaymentsPage() {
  return <AdminPaymentsView />
}
