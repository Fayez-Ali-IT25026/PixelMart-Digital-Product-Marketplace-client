export const ROLES = ["buyer", "seller", "admin"] as const

export type Role = (typeof ROLES)[number]

/** Roles a visitor may choose during public registration. Admin is never public. */
export const PUBLIC_ROLES = ["buyer", "seller"] as const

export type PublicRole = (typeof PUBLIC_ROLES)[number]

export function isPublicRole(value: unknown): value is PublicRole {
  return value === "buyer" || value === "seller"
}

/**
 * Where each role lands after signing in.
 * The dashboard pages themselves are added in a later task.
 */
export function dashboardPathForRole(role?: string | null) {
  switch (role) {
    case "seller":
      return "/seller-dashboard"
    case "admin":
      return "/admin-dashboard"
    default:
      return "/buyer-dashboard"
  }
}
