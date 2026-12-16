import type { ReactNode } from "react"

import { requireDashboardRole } from "@/lib/session"

export default async function BuyerDashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireDashboardRole("buyer")
  return <>{children}</>
}
