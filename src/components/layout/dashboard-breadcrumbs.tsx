"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { dashboardPathForRole, type Role } from "@/lib/auth/roles"
import { metaForRole, navItemForPath } from "@/lib/dashboard-nav"

/** Route-aware breadcrumbs for a role dashboard, e.g. Admin / Users. */
export function DashboardBreadcrumbs({ role }: { role: Role }) {
  const pathname = usePathname()
  const meta = metaForRole(role)
  const current = navItemForPath(role, pathname)

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/" />}>PIXELMART</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href={dashboardPathForRole(role)} />}>
            {meta.label}
          </BreadcrumbLink>
        </BreadcrumbItem>
        {current ? (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{current.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </>
        ) : null}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
