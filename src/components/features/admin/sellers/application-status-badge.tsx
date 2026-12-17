import { Badge } from "@/components/ui/badge"
import type { ApiSellerApplicationStatus } from "@/lib/api/client"
import { cn } from "@/lib/utils"

const labels: Record<ApiSellerApplicationStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
}

const styles: Record<ApiSellerApplicationStatus, string> = {
  pending: "border-amber-500/25 bg-amber-500/10 text-amber-700",
  approved: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700",
  rejected: "border-destructive/25 bg-destructive/10 text-destructive",
}

export function ApplicationStatusBadge({
  status,
}: {
  status: ApiSellerApplicationStatus
}) {
  return (
    <Badge variant="outline" className={cn("rounded-full", styles[status])}>
      {labels[status]}
    </Badge>
  )
}
