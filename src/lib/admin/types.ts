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
  /** Short month label, e.g. "Jan". */
  month: string
  sales: number
  revenue: number
}

export type UserRegistrationPoint = {
  month: string
  users: number
}

export type CategoryDistributionPoint = {
  category: string
  products: number
}
