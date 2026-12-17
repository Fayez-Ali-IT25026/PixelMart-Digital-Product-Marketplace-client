import Link from "next/link"

import { ArrowUpRight } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { getInitials } from "@/lib/utils"

/** Compact seller block linking to the public seller profile. */
export function SellerCard({
  sellerId,
  sellerName,
}: {
  sellerId: string
  sellerName: string
}) {
  return (
    <div className="mt-5 flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-4">
      <Avatar className="size-10">
        <AvatarFallback className="bg-ink text-xs font-semibold text-paper">
          {getInitials(sellerName)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0">
        <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Sold by
        </p>
        <p className="truncate text-sm font-medium text-ink">{sellerName}</p>
      </div>

      <Link
        href={`/sellers/${sellerId}`}
        className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
      >
        View profile
        <ArrowUpRight className="size-3.5" />
      </Link>
    </div>
  )
}
