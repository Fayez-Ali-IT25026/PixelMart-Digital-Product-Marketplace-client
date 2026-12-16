import type { ReactNode } from "react"

import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import type { Role } from "@/lib/roles"

/**
 * Shared dashboard shell used by every role.
 * Sidebar + header are responsive; the content area is ready for pages.
 */
export function DashboardShell({
  role,
  children,
}: {
  role: Role
  children: ReactNode
}) {
  return (
    <SidebarProvider>
      <DashboardSidebar role={role} />
      <SidebarInset id="main">
        <DashboardHeader role={role} />
        <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
