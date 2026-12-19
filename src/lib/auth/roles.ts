export const ROLES = ["buyer", "seller", "admin"] as const

export type Role = (typeof ROLES)[number]

/**
 * Where each role lands after signing in.
 * Dashboard pages are under /dashboard/<role>.
 */
export function dashboardPathForRole(role?: string | null) {
  switch (role) {
    case "seller":
      return "/dashboard/seller"
    case "admin":
      return "/dashboard/admin"
    default:
      return "/dashboard/buyer"
  }
}
