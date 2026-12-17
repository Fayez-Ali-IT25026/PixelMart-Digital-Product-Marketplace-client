import { Badge } from "@/components/ui/badge"
import type { ApiUserRole, ApiUserStatus } from "@/lib/api/client"
import { cn } from "@/lib/utils"

const roleLabels: Record<ApiUserRole, string> = {
  admin: "Admin",
  seller: "Seller",
  buyer: "Buyer",
}

const roleStyles: Record<ApiUserRole, string> = {
  admin: "border-brand/25 bg-brand-soft text-brand",
  seller: "border-amber-500/25 bg-amber-500/10 text-amber-700",
  buyer: "border-border bg-muted text-muted-foreground",
}

export function UserRoleBadge({ role }: { role: ApiUserRole }) {
  return (
    <Badge variant="outline" className={cn("rounded-full", roleStyles[role])}>
      {roleLabels[role]}
    </Badge>
  )
}

export function UserStatusBadge({ status }: { status: ApiUserStatus }) {
  const blocked = status === "blocked"

  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full",
        blocked
          ? "border-destructive/25 bg-destructive/10 text-destructive"
          : "border-emerald-500/25 bg-emerald-500/10 text-emerald-700"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          blocked ? "bg-destructive" : "bg-emerald-500"
        )}
      />
      {blocked ? "Blocked" : "Active"}
    </Badge>
  )
}
