import type { ReactNode } from "react"

import { redirect } from "next/navigation"

import { DashboardShell } from "@/components/layout/dashboard-shell"
import type { Role } from "@/lib/auth/roles"
import { getCurrentSession } from "@/lib/auth/session"

// The session check must finish before anything renders, so dashboard
// navigations are allowed to block while the user is verified.
export const instant = false

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const session = await getCurrentSession()
  if (!session) redirect("/signin")

  const role = (session.user.role ?? "buyer") as Role

  return <DashboardShell role={role}>{children}</DashboardShell>
}
