import type { ReactNode } from "react"

import { requireDashboardRole } from "@/lib/auth/session"

// The role check blocks before rendering, so this segment has no instant shell.
export const instant = false

export default async function SellerDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireDashboardRole("seller")
  return <>{children}</>
}
