import { Wallet } from "lucide-react"

import { DashboardPlaceholder } from "@/components/shared/dashboard-placeholder"

export default function AdminPaymentsPage() {
  return (
    <DashboardPlaceholder
      title="Payments"
      description="Payment records, payouts and reconciliation will live here once the admin API is connected."
      icon={Wallet}
    />
  )
}
