import { auth } from "@/lib/auth"
import type { Role } from "@/lib/roles"

/**
 * Reads the Better Auth session for a request (server-side).
 * Pass `await headers()` from a page or `request.headers` from a route handler.
 */
export function getSession(requestHeaders: Headers) {
  return auth.api.getSession({ headers: requestHeaders })
}

/** True when the session belongs to a user with one of the given roles. */
export async function hasRole(requestHeaders: Headers, ...roles: Role[]) {
  const session = await getSession(requestHeaders)
  if (!session) return false
  return roles.includes(session.user.role as Role)
}
