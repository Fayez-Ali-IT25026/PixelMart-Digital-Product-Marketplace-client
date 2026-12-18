"use client"

import { useEffect, useState } from "react"

import {
  Boxes,
  CheckCircle2,
  Clock3,
  ShieldAlert,
  Star,
  TrendingUp,
  Wallet,
  XCircle,
  type LucideIcon,
} from "lucide-react"

import { AddProductButton } from "@/components/features/seller/add-product-button"
import { BestSellingProducts } from "@/components/features/seller/best-selling-products"
import { SalesEarningsChart } from "@/components/features/seller/sales-earnings-chart"
import { StatCard } from "@/components/shared/stat-card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiSellerOverview } from "@/lib/api/client"
import { fetchSellerOverview } from "@/lib/api/seller-dashboard"
import { authClient } from "@/lib/auth/auth-client"
import { formatPrice } from "@/lib/utils"

type Accent = "ink" | "brand" | "positive" | "warning" | "negative"

type StatDefinition = {
  key: keyof ApiSellerOverview["statistics"]
  label: string
  icon: LucideIcon
  accent: Accent
  hint: string
  format?: (value: number) => string
}

const catalogStats: StatDefinition[] = [
  {
    key: "totalProducts",
    label: "Total Products",
    icon: Boxes,
    accent: "ink",
    hint: "All your listings",
  },
  {
    key: "approvedProducts",
    label: "Approved Products",
    icon: CheckCircle2,
    accent: "positive",
    hint: "Live in the marketplace",
  },
  {
    key: "pendingProducts",
    label: "Pending Products",
    icon: Clock3,
    accent: "warning",
    hint: "Waiting for review",
  },
  {
    key: "rejectedProducts",
    label: "Rejected Products",
    icon: XCircle,
    accent: "negative",
    hint: "Needs your attention",
  },
]

const performanceStats: StatDefinition[] = [
  {
    key: "totalSales",
    label: "Total Sales",
    icon: TrendingUp,
    accent: "brand",
    hint: "Paid orders only",
    format: formatPrice,
  },
  {
    key: "estimatedEarnings",
    label: "Estimated Earnings",
    icon: Wallet,
    accent: "ink",
    hint: "After marketplace commission",
    format: formatPrice,
  },
  {
    key: "averageProductRating",
    label: "Average Product Rating",
    icon: Star,
    accent: "positive",
    hint: "Across your rated products",
  },
]

export function SellerOverviewView() {
  const { data: session } = authClient.useSession()
  const firstName = session?.user?.name?.split(" ")[0] ?? "there"

  const [data, setData] = useState<ApiSellerOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const overview = await fetchSellerOverview()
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

  function renderValue(definition: StatDefinition) {
    if (loading) return <Skeleton className="h-7 w-20" />

    const value = data?.statistics[definition.key]
    if (value === undefined) return "—"
    if (definition.key === "averageProductRating") {
      return value > 0 ? `${value.toFixed(1)} / 5` : "—"
    }
    return definition.format ? definition.format(value) : value
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
            Welcome back,{" "}
            <span className="font-display font-normal italic">{firstName}</span>
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Here&apos;s how your store is performing.
          </p>
        </div>
        <AddProductButton />
      </section>

      {error ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          {error}
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto rounded-full"
            onClick={() => setRefreshKey((key) => key + 1)}
          >
            Retry
          </Button>
        </div>
      ) : null}

      <section
        aria-label="Product statistics"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        {catalogStats.map((definition) => (
          <StatCard
            key={definition.key}
            label={definition.label}
            value={renderValue(definition)}
            icon={definition.icon}
            accent={definition.accent}
            hint={definition.hint}
          />
        ))}
      </section>

      <section
        aria-label="Sales statistics"
        className="grid gap-3 sm:grid-cols-3 sm:gap-4"
      >
        {performanceStats.map((definition) => (
          <StatCard
            key={definition.key}
            label={definition.label}
            value={renderValue(definition)}
            icon={definition.icon}
            accent={definition.accent}
            hint={definition.hint}
          />
        ))}
      </section>

      {loading ? (
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
          <Skeleton className="h-80 w-full rounded-2xl lg:col-span-2" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      ) : data ? (
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
          <SalesEarningsChart
            data={data.monthlyPerformance}
            className="lg:col-span-2"
          />
          <BestSellingProducts products={data.bestSellers} />
        </div>
      ) : null}
    </div>
  )
}
