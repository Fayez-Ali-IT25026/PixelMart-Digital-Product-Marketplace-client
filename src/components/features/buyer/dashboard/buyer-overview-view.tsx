"use client"

import { useEffect, useState } from "react"

import Link from "next/link"

import {
  ArrowRight,
  Compass,
  Download,
  Heart,
  Package,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Star,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import { DownloadButton } from "@/components/features/buyer/downloads/download-button"
import {
  OrderStatusBadge,
  paymentStatusOf,
} from "@/components/shared/order-status-badge"
import { StatCard } from "@/components/shared/stat-card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiBuyerOverview } from "@/lib/api/client"
import { fetchBuyerOverview } from "@/lib/api/buyer-dashboard"
import { authClient } from "@/lib/auth/auth-client"
import { cn, formatDate, formatPrice, getInitials } from "@/lib/utils"

type StatDefinition = {
  key: keyof ApiBuyerOverview["statistics"]
  label: string
  icon: LucideIcon
  accent: "ink" | "brand" | "positive" | "warning"
  hint: string
  format?: (value: number) => string
}

const statDefinitions: StatDefinition[] = [
  {
    key: "totalPurchases",
    label: "Total Purchases",
    icon: ShoppingBag,
    accent: "ink",
    hint: "Paid orders",
  },
  {
    key: "purchasedProducts",
    label: "Purchased Products",
    icon: Package,
    accent: "ink",
    hint: "Unique products bought",
  },
  {
    key: "totalAmountSpent",
    label: "Total Spent",
    icon: Wallet,
    accent: "brand",
    hint: "Successful payments only",
    format: formatPrice,
  },
  {
    key: "wishlistItems",
    label: "Wishlist Items",
    icon: Heart,
    accent: "brand",
    hint: "Saved for later",
  },
  {
    key: "downloadableProducts",
    label: "Downloadable Products",
    icon: Download,
    accent: "positive",
    hint: "Unique products you own",
  },
  {
    key: "totalReviews",
    label: "Total Reviews",
    icon: Star,
    accent: "warning",
    hint: "Reviews you wrote",
  },
]

const quickLinks: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Explore Products", href: "/products", icon: Compass },
  { label: "My Purchases", href: "/dashboard/buyer/purchases", icon: Package },
  { label: "My Wishlist", href: "/dashboard/buyer/wishlist", icon: Heart },
  { label: "Profile Settings", href: "/dashboard/buyer/profile", icon: Settings },
]

function BuyerProfileHeader() {
  const { data: session } = authClient.useSession()
  const user = session?.user

  return (
    <section
      aria-label="Your profile"
      className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
    >
      <div className="flex min-w-0 items-center gap-4">
        <Avatar className="size-12">
          {user?.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback className="bg-ink text-sm font-semibold text-paper">
            {getInitials(user?.name)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Signed in as
          </p>
          <h1 className="mt-0.5 truncate font-heading text-xl font-semibold tracking-[-0.02em] text-ink">
            {user?.name ?? "Buyer"}
          </h1>
          <p className="truncate text-sm text-muted-foreground">
            {user?.email ?? ""}
          </p>
        </div>
      </div>

      <Badge variant="outline" className="w-fit rounded-full capitalize">
        Buyer
      </Badge>
    </section>
  )
}

function SectionSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[0, 1, 2].map((index) => (
        <Skeleton key={index} className="h-14 w-full rounded-xl" />
      ))}
    </div>
  )
}

export function BuyerOverviewView() {
  const [data, setData] = useState<ApiBuyerOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const overview = await fetchBuyerOverview()
        if (!cancelled) setData(overview)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error && err.message === "Session expired"
              ? "Session expired"
              : err instanceof Error
                ? err.message
                : "Couldn't load your dashboard."
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  function refresh() {
    setRefreshKey((key) => key + 1)
  }

  const purchases = data?.recentPurchases ?? []
  const downloads = data?.recentDownloads ?? []

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <BuyerProfileHeader />

      <section aria-label="Quick links" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {quickLinks.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-center gap-2.5 rounded-2xl border border-border/70 bg-card p-3 text-sm font-medium text-ink transition-colors hover:border-ink/20 hover:bg-muted/40"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-ink/5 text-ink">
              <Icon className="size-4" />
            </span>
            <span className="truncate">{label}</span>
            <ArrowRight className="ml-auto size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </Link>
        ))}
      </section>

      {error ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          {error}
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto rounded-full"
            onClick={refresh}
          >
            Retry
          </Button>
        </div>
      ) : null}

      <section
        aria-label="Purchase statistics"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        {statDefinitions.map(({ key, label, icon, accent, hint, format }) => (
          <StatCard
            key={key}
            label={label}
            icon={icon}
            accent={accent}
            hint={hint}
            value={
              loading ? (
                <Skeleton className="h-7 w-20" />
              ) : data ? (
                format ? format(data.statistics[key]) : data.statistics[key]
              ) : (
                "—"
              )
            }
          />
        ))}
      </section>

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
        <section
          aria-labelledby="recent-purchases"
          className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6"
        >
          <header className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2
                id="recent-purchases"
                className="font-heading text-base font-semibold text-ink"
              >
                Recent purchases
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Your latest orders
              </p>
            </div>
            <Link
              href="/dashboard/buyer/purchases"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm", className: "rounded-full" })
              )}
            >
              View all
              <ArrowRight className="size-3.5" />
            </Link>
          </header>

          {loading ? (
            <div className="mt-4">
              <SectionSkeleton />
            </div>
          ) : purchases.length === 0 ? (
            <div className="mt-4 flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
              <Package className="size-5 opacity-60" />
              <p className="text-xs">No purchases yet.</p>
              <Link
                href="/products"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm", className: "rounded-full" })
                )}
              >
                Explore products
              </Link>
            </div>
          ) : (
            <ul className="mt-4 flex flex-col divide-y divide-border/70">
              {purchases.map((order) => (
                <li key={order.id} className="flex flex-wrap items-center gap-2 py-3 first:pt-0 last:pb-0">
                  <div className="size-9 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {order.items[0]?.image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
                      <img
                        src={order.items[0].image}
                        alt=""
                        className="size-full object-cover"
                      />
                    ) : (
                      <span className="flex size-full items-center justify-center text-muted-foreground">
                        <Package className="size-4" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {order.items
                        .slice(0, 2)
                        .map((item) => item.name)
                        .join(", ")}
                      {order.items.length > 2 ? ` +${order.items.length - 2} more` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      #{order.id.slice(-8)} · {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <span className="text-sm font-semibold text-ink">
                    {formatPrice(order.total)}
                  </span>
                  <OrderStatusBadge status={paymentStatusOf(order)} />
                  <OrderStatusBadge status={order.status} />
                  <Link
                    href={`/dashboard/buyer/purchases/${order.id}`}
                    className="text-xs font-medium text-ink underline-offset-4 hover:underline"
                  >
                    View
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="recent-downloads"
          className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6"
        >
          <header>
            <h2
              id="recent-downloads"
              className="font-heading text-base font-semibold text-ink"
            >
              Recent downloads
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Files you accessed recently
            </p>
          </header>

          {loading ? (
            <div className="mt-4">
              <SectionSkeleton />
            </div>
          ) : downloads.length === 0 ? (
            <div className="mt-4 flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
              <Download className="size-5 opacity-60" />
              <p className="text-xs">
                No downloads yet. Purchased products with a file appear here.
              </p>
            </div>
          ) : (
            <ul className="mt-4 flex flex-col divide-y divide-border/70">
              {downloads.map((item) => (
                <li key={item.productId} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="size-11 shrink-0 overflow-hidden rounded-xl bg-muted">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
                      <img src={item.image} alt="" className="size-full object-cover" />
                    ) : (
                      <span className="flex size-full items-center justify-center text-muted-foreground">
                        <Package className="size-4" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.lastAccessedAt
                        ? `Last accessed ${formatDate(item.lastAccessedAt)}`
                        : "Not accessed yet"}{" "}
                      · {item.downloadCount} download{item.downloadCount === 1 ? "" : "s"}
                    </p>
                  </div>

                  <DownloadButton productId={item.productId} onDownloaded={refresh} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
