import type { ReactNode } from "react"

import { DashboardBreadcrumbs } from "@/components/layout/dashboard-breadcrumbs"
import { requireDashboardRole } from "@/lib/auth/session"

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireDashboardRole("admin")

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <DashboardBreadcrumbs role="admin" />
      {children}
    </div>
  )
}
