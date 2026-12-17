import type { ComponentProps } from "react"

import {
  Boxes,
  ClipboardCheck,
  Package,
  ShoppingBag,
  Store,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import { StatCard } from "@/components/shared/stat-card"
import type { AdminStatKey, AdminStats } from "@/lib/admin/types"
import { formatPrice } from "@/lib/utils"

type Accent = NonNullable<ComponentProps<typeof StatCard>["accent"]>

type StatDefinition = {
  key: AdminStatKey
  label: string
  icon: LucideIcon
  accent: Accent
  hint: string
  format?: (value: number) => string
}

const statDefinitions: StatDefinition[] = [
  {
    key: "totalUsers",
    label: "Total Users",
    icon: Users,
    accent: "ink",
    hint: "All registered accounts",
  },
  {
    key: "totalSellers",
    label: "Total Sellers",
    icon: Store,
    accent: "brand",
    hint: "Seller accounts",
  },
  {
    key: "totalBuyers",
    label: "Total Buyers",
    icon: ShoppingBag,
    accent: "positive",
    hint: "Buyer accounts",
  },
  {
    key: "totalProducts",
    label: "Total Products",
    icon: Boxes,
    accent: "ink",
    hint: "Listings across the marketplace",
  },
  {
    key: "pendingApprovals",
    label: "Pending Approvals",
    icon: ClipboardCheck,
    accent: "warning",
    hint: "Seller applications and listings",
  },
  {
    key: "totalOrders",
    label: "Total Orders",
    icon: Package,
    accent: "brand",
    hint: "Orders placed",
  },
  {
    key: "verifiedRevenue",
    label: "Verified Gross Revenue",
    icon: Wallet,
    accent: "positive",
    hint: "Paid and verified payments",
    format: formatPrice,
  },
]

/**
 * Platform statistics. Without `stats` every card shows a not-connected state
 * instead of invented numbers.
 */
export function AdminStatCards({ stats }: { stats?: AdminStats }) {
  return (
    <section
      aria-label="Platform statistics"
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
    >
      {statDefinitions.map(({ key, label, icon, accent, hint, format }) => {
        const value = stats?.[key]

        return (
          <StatCard
            key={key}
            label={label}
            value={value === undefined ? "—" : format ? format(value) : value}
            icon={icon}
            accent={accent}
            hint={value === undefined ? "Not connected yet" : hint}
          />
        )
      })}
    </section>
  )
}
