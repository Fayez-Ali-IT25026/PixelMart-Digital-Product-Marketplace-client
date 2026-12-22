import { cache } from "react"

import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth/auth"
import { ROLES, dashboardPathForRole, type Role } from "@/lib/auth/roles"

/**
 * Reads the Better Auth session for a request (server-side).
 * Pass `await headers()` from a page or `request.headers` from a route handler.
 */
export async function getSession(requestHeaders: Headers) {
  const session = await auth.api.getSession({ headers: requestHeaders })
  if (!session) return null

  // A blocked account keeps its session row, but must not use the platform.
  if (session.user.status === "blocked") return null

  return session
}

/** True when the session belongs to a user with one of the given roles. */
export async function hasRole(requestHeaders: Headers, ...roles: Role[]) {
  const session = await getSession(requestHeaders)
  if (!session) return false
  return roles.includes(session.user.role as Role)
}

/**
 * Session for the current request, de-duplicated across layouts and pages
 * so one dashboard visit only hits the database once.
 */
export const getCurrentSession = cache(async () => {
  return getSession(await headers())
})

/**
 * Guard for dashboard sections: guests are sent to sign-in and
 * users who open the wrong dashboard are sent back to their own.
 */
export async function requireDashboardRole(role: Role) {
  const session = await getCurrentSession()
  if (!session) redirect("/signin")

  const storedRole = session.user.role
  // Unknown role values must never bounce between dashboards forever.
  const actualRole: Role = ROLES.includes(storedRole as Role)
    ? (storedRole as Role)
    : "buyer"
  if (actualRole !== role) redirect(dashboardPathForRole(actualRole))

  return session
}
