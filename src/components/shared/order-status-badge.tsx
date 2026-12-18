import { Badge } from "@/components/ui/badge"
import type { ApiBuyerOrder, ApiOrderStatus } from "@/lib/api/client"
import { cn } from "@/lib/utils"

const labels: Record<ApiOrderStatus, string> = {
  pending: "Pending",
  paid: "Paid",
  cancelled: "Cancelled",
  refunded: "Refunded",
}

const styles: Record<ApiOrderStatus, string> = {
  pending: "border-amber-500/25 bg-amber-500/10 text-amber-700",
  paid: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700",
  cancelled: "border-border bg-muted text-muted-foreground",
  refunded: "border-sky-500/25 bg-sky-500/10 text-sky-700",
}

export function OrderStatusBadge({ status }: { status: ApiOrderStatus }) {
  return (
    <Badge variant="outline" className={cn("rounded-full", styles[status])}>
      {labels[status]}
    </Badge>
  )
}

/**
 * Payment state derived from the one status field the backend stores
 * (plus paidAt). Nothing is invented - a pending order is simply "Pending".
 */
export function paymentStatusOf(
  order: Pick<ApiBuyerOrder, "status" | "paidAt">
): ApiOrderStatus {
  if (order.status === "refunded") return "refunded"
  if (order.status === "paid") return "paid"
  if (order.status === "cancelled") return "cancelled"
  return order.paidAt ? "paid" : "pending"
}
