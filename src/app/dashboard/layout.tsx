import type { ReactNode } from "react"

import { redirect } from "next/navigation"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import type { Role } from "@/lib/roles"
import { getCurrentSession } from "@/lib/session"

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
