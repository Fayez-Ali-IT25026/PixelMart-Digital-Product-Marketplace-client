"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { ArrowUpRight, Bell } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { AccountMenu } from "@/components/layout/user-menu"
import { metaForRole, navItemForPath } from "@/lib/dashboard-nav"
import type { Role } from "@/lib/auth/roles"

export function DashboardHeader({ role }: { role: Role }) {
  const pathname = usePathname()
  const meta = metaForRole(role)
  const currentPage = navItemForPath(role, pathname)

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur-xl sm:px-6">
      <SidebarTrigger className="-ml-1 text-ink" />
      <span aria-hidden className="h-5 w-px bg-border" />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold tracking-tight text-ink">
          {currentPage?.title ?? `${meta.label} dashboard`}
        </p>
        <p className="hidden truncate text-xs text-muted-foreground sm:block">
          {meta.label} dashboard
        </p>
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <Link
          href="/"
          className="hidden items-center gap-1.5 rounded-full border border-border bg-card/70 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-ink sm:inline-flex"
        >
          View store
          <ArrowUpRight className="size-3.5" />
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 rounded-full text-ink"
          aria-label="Notifications"
        >
          <Bell className="size-[18px]" />
        </Button>
        <AccountMenu />
      </div>
    </header>
  )
}
