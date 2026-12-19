import { redirect } from "next/navigation"

import { dashboardPathForRole } from "@/lib/auth/roles"
import { getCurrentSession } from "@/lib/auth/session"

// Reads the session, so it renders per request.
export const instant = false

/**
 * Top-level Profile entry point. The editable profile lives in each role's
 * dashboard, so this route sends the user to the right one instead of
 * duplicating the same forms a fourth time.
 */
export default async function ProfilePage() {
  const session = await getCurrentSession()

  if (!session) redirect("/signin?redirect=/profile")

  redirect(`${dashboardPathForRole(session.user.role)}/profile`)
}
