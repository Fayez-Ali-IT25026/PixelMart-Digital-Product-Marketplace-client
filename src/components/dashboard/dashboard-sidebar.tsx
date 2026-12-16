"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { ArrowLeft } from "lucide-react"

import { SiteLogo } from "@/components/site-logo"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { metaForRole, navForRole } from "@/lib/dashboard-nav"
import type { Role } from "@/lib/roles"
import { cn } from "@/lib/utils"

/** The most specific nav href matching the current path. */
function bestMatch(pathname: string, hrefs: string[]) {
  let best: string | null = null
  for (const href of hrefs) {
    if (pathname === href || pathname.startsWith(`${href}/`)) {
      if (!best || href.length > best.length) best = href
    }
  }
  return best
}

export function DashboardSidebar({ role }: { role: Role }) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
  const meta = metaForRole(role)
  const groups = navForRole(role)
  const RoleIcon = meta.icon
  const activeHref = bestMatch(
    pathname,
    groups.flatMap((group) => group.items.map((item) => item.href))
  )

  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader className="gap-3 border-b border-sidebar-border/70 px-4 py-4">
        <Link href="/" className="px-0.5" aria-label="PIXELMART home">
          <SiteLogo />
        </Link>
        <span className="flex w-fit items-center gap-1.5 rounded-full border border-sidebar-border bg-sidebar-accent/60 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-sidebar-foreground/60 uppercase">
          <RoleIcon className="size-3 text-brand" />
          {meta.label} account
        </span>
      </SidebarHeader>

      <SidebarContent className="px-2 py-3">
        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-[10px] font-semibold tracking-[0.16em] uppercase">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const Icon = item.icon
                  const active = item.href === activeHref

                  if (item.soon) {
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton
                          aria-disabled
                          className="text-sidebar-foreground/40 hover:bg-transparent hover:text-sidebar-foreground/40"
                        >
                          <Icon />
                          <span>{item.title}</span>
                          <span className="ml-auto rounded-full border border-sidebar-border px-1.5 py-0.5 text-[9px] font-medium tracking-wide uppercase">
                            Soon
                          </span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  }

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={active}
                        render={
                          <Link
                            href={item.href}
                            onClick={() => {
                              if (isMobile) setOpenMobile(false)
                            }}
                          />
                        }
                        className={cn(
                          "h-9",
                          "data-active:bg-ink data-active:text-paper data-active:hover:bg-ink data-active:hover:text-paper",
                          !active && "text-sidebar-foreground/75"
                        )}
                      >
                        <Icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/70 p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/" />}
              className="text-sidebar-foreground/60"
            >
              <ArrowLeft />
              <span>Back to store</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
