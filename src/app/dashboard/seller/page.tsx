import {
  Boxes,
  CheckCircle2,
  Clock3,
  TrendingUp,
  Wallet,
  XCircle,
} from "lucide-react"

import { AddProductButton } from "@/components/features/seller/add-product-button"
import { BestSellingProducts } from "@/components/features/seller/best-selling-products"
import { SalesEarningsChart } from "@/components/features/seller/sales-earnings-chart"
import { StatCard } from "@/components/features/seller/stat-card"
import {
  bestSellers,
  monthlyPerformance,
  productStats,
  salesSummary,
} from "@/lib/data/seller-overview-data"
import { getCurrentSession } from "@/lib/auth/session"
import { formatPrice } from "@/lib/utils"

export default async function SellerDashboardPage() {
  const session = await getCurrentSession()
  const firstName = session?.user.name?.split(" ")[0] ?? "there"

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Welcome */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
            Welcome back,{" "}
            <span className="font-display font-normal italic">{firstName}</span>
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Here&apos;s how your store is performing today.
          </p>
        </div>
        <AddProductButton />
      </section>

      {/* Product stats */}
      <section
        aria-label="Product stats"
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        <StatCard
          label="Total Products"
          value={productStats.total}
          icon={Boxes}
          accent="ink"
          hint="All listings in your store"
        />
        <StatCard
          label="Approved Products"
          value={productStats.approved}
          icon={CheckCircle2}
          accent="positive"
          hint="Live on the marketplace"
        />
        <StatCard
          label="Pending Products"
          value={productStats.pending}
          icon={Clock3}
          accent="warning"
          hint="Waiting for review"
        />
        <StatCard
          label="Rejected Products"
          value={productStats.rejected}
          icon={XCircle}
          accent="negative"
          hint="Needs your attention"
        />
      </section>

      {/* Sales summary */}
      <section
        aria-label="Sales summary"
        className="grid gap-3 sm:grid-cols-2 sm:gap-4"
      >
        <StatCard
          label="Total Sales"
          value={formatPrice(salesSummary.totalSales)}
          icon={TrendingUp}
          accent="brand"
          hint="Across all paid orders"
        />
        <StatCard
          label="Estimated Earnings"
          value={formatPrice(salesSummary.estimatedEarnings)}
          icon={Wallet}
          accent="ink"
          hint={`After ${salesSummary.commissionRate}% marketplace commission`}
        />
      </section>

      {/* Chart + best sellers */}
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
        <SalesEarningsChart data={monthlyPerformance} className="lg:col-span-2" />
        <BestSellingProducts products={bestSellers} />
      </div>
    </div>
  )
}
