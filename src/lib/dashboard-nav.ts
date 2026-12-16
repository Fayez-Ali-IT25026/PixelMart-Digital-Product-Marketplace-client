import {
  Boxes,
  ClipboardCheck,
  Heart,
  LayoutDashboard,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import type { Role } from "@/lib/roles"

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
    tagline: "Your store, products and payouts",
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
        { title: "Orders", href: "/dashboard/buyer/orders", icon: Package, soon: true },
        { title: "Wishlist", href: "/dashboard/buyer/wishlist", icon: Heart, soon: true },
      ],
    },
    {
      label: "Account",
      items: [
        {
          title: "Become a seller",
          href: "/dashboard/buyer/become-seller",
          icon: Store,
          soon: true,
        },
      ],
    },
  ],
  seller: [
    {
      label: "Store",
      items: [
        { title: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
        { title: "Products", href: "/dashboard/seller/products", icon: Boxes, soon: true },
        { title: "Orders", href: "/dashboard/seller/orders", icon: Package, soon: true },
      ],
    },
    {
      label: "Finance",
      items: [
        { title: "Payouts", href: "/dashboard/seller/payouts", icon: Wallet, soon: true },
      ],
    },
  ],
  admin: [
    {
      label: "Management",
      items: [
        { title: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
        {
          title: "Seller applications",
          href: "/dashboard/admin/seller-applications",
          icon: ClipboardCheck,
          soon: true,
        },
        { title: "Users", href: "/dashboard/admin/users", icon: Users, soon: true },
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
