import {
  Boxes,
  CircleUserRound,
  Heart,
  LayoutDashboard,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import type { Role } from "@/lib/auth/roles"

export type DashboardNavItem = {
  title: string
  href: string
  icon: LucideIcon
  /** Page not built yet - shown disabled until we implement it. */
  soon?: boolean
}

export type DashboardNavGroup = {
  label: string
  items: DashboardNavItem[]
}

export const dashboardMeta: Record<
  Role,
  { label: string; tagline: string; icon: LucideIcon }
> = {
  buyer: {
    label: "Buyer",
    tagline: "Orders, wishlist and your account",
    icon: ShoppingBag,
  },
  seller: {
    label: "Seller",
    tagline: "Your store, products and earnings",
    icon: Store,
  },
  admin: {
    label: "Admin",
    tagline: "Users, sellers and platform management",
    icon: ShieldCheck,
  },
}

export const dashboardNav: Record<Role, DashboardNavGroup[]> = {
  buyer: [
    {
      label: "Shopping",
      items: [
        { title: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
        {
          title: "My Purchases",
          href: "/dashboard/buyer/purchases",
          icon: Package,
        },
        { title: "Wishlist", href: "/dashboard/buyer/wishlist", icon: Heart },
        { title: "My Reviews", href: "/dashboard/buyer/reviews", icon: Star },
      ],
    },
    {
      label: "Account",
      items: [
        {
          title: "Profile",
          href: "/dashboard/buyer/profile",
          icon: CircleUserRound,
        },
        {
          title: "Become a seller",
          href: "/dashboard/buyer/become-seller",
          icon: Store,
        },
      ],
    },
  ],
  seller: [
    {
      label: "Store",
      items: [
        { title: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
        { title: "My Products", href: "/dashboard/seller/products", icon: Boxes },
        { title: "Add Product", href: "/dashboard/seller/products/new", icon: Plus },
      ],
    },
    {
      label: "Performance",
      items: [
        { title: "Sales", href: "/dashboard/seller/sales", icon: TrendingUp },
        { title: "Earnings", href: "/dashboard/seller/earnings", icon: Wallet },
        { title: "Reviews", href: "/dashboard/seller/reviews", icon: Star },
      ],
    },
    {
      label: "Account",
      items: [
        {
          title: "Seller Profile",
          href: "/dashboard/seller/profile",
          icon: CircleUserRound,
        },
      ],
    },
  ],
  admin: [
    {
      label: "Platform",
      items: [
        { title: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
        { title: "Users", href: "/dashboard/admin/users", icon: Users },
        {
          title: "Seller Applications",
          href: "/dashboard/admin/sellers",
          icon: Store,
        },
      ],
    },
    {
      label: "Marketplace",
      items: [
        { title: "Products", href: "/dashboard/admin/products", icon: Boxes },
        { title: "Orders", href: "/dashboard/admin/orders", icon: Package },
        { title: "Payments", href: "/dashboard/admin/payments", icon: Wallet },
        { title: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
      ],
    },
    {
      label: "Account",
      items: [
        {
          title: "Admin Profile",
          href: "/dashboard/admin/profile",
          icon: CircleUserRound,
        },
      ],
    },
  ],
}

export function navForRole(role?: string | null) {
  if (role === "seller" || role === "admin") return dashboardNav[role]
  return dashboardNav.buyer
}

export function metaForRole(role?: string | null) {
  if (role === "seller" || role === "admin") return dashboardMeta[role]
  return dashboardMeta.buyer
}

/** The most specific nav href matching the current path. */
export function activeHrefFor(pathname: string, hrefs: string[]) {
  let best: string | null = null
  for (const href of hrefs) {
    if (pathname === href || pathname.startsWith(`${href}/`)) {
      if (!best || href.length > best.length) best = href
    }
  }
  return best
}

/** The nav entry for the current page, used for the header title. */
export function navItemForPath(role: Role, pathname: string) {
  const items = navForRole(role).flatMap((group) => group.items)
  const href = activeHrefFor(
    pathname,
    items.map((item) => item.href)
  )
  return items.find((item) => item.href === href) ?? null
}
