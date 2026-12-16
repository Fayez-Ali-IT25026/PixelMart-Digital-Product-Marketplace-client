import type { ReactNode } from "react"

import { requireDashboardRole } from "@/lib/session"

export default async function SellerDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireDashboardRole("seller")
  return <>{children}</>
}
