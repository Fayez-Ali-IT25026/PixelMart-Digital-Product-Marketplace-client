import { Badge } from "@/components/ui/badge"
import type { ApiProductStatus } from "@/lib/api/client"
import { cn } from "@/lib/utils"

const labels: Record<ApiProductStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  archived: "Archived",
}

const styles: Record<ApiProductStatus, string> = {
  pending: "border-amber-500/25 bg-amber-500/10 text-amber-700",
  approved: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700",
  rejected: "border-destructive/25 bg-destructive/10 text-destructive",
  archived: "border-border bg-muted text-muted-foreground",
}

export function ProductStatusBadge({ status }: { status: ApiProductStatus }) {
  return (
    <Badge variant="outline" className={cn("rounded-full", styles[status])}>
      {labels[status]}
    </Badge>
  )
}
