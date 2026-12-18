/**
 * Data contracts for the admin dashboard.
 * They describe what the admin API will return, so components can be wired to
 * real endpoints later without changing their props.
 */

export type AdminStatKey =
  | "totalUsers"
  | "totalSellers"
  | "totalBuyers"
  | "totalProducts"
  | "pendingApprovals"
  | "totalOrders"
  | "verifiedRevenue"

/** Missing keys mean "not loaded yet" and render as a not-connected state. */
export type AdminStats = Partial<Record<AdminStatKey, number>>

export type MonthlySalesRevenuePoint = {
  /** Stable "YYYY-MM" key. */
  month: string
  /** Short axis label, e.g. "Jan". */
  label: string
  sales: number
  revenue: number
}

export type UserRegistrationPoint = {
  month: string
  label: string
  users: number
}

export type CategoryDistributionPoint = {
  category: string
  products: number
}

/** Response of GET /admin/dashboard/overview. */
export type ApiAdminOverview = {
  statistics: AdminStats
  monthlySalesRevenue: MonthlySalesRevenuePoint[]
  userRegistrations: UserRegistrationPoint[]
  categoryDistribution: CategoryDistributionPoint[]
}
