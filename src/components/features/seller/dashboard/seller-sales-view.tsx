"use client"

import { useEffect, useState } from "react"

import {
  Package,
  Percent,
  RotateCcw,
  Search,
  ShieldAlert,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react"

import { StatCard } from "@/components/shared/stat-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import type { PaginationMeta, ApiSellerSales } from "@/lib/api/client"
import { fetchSellerSales } from "@/lib/api/seller-dashboard"
import { formatDate, formatPrice } from "@/lib/utils"

const PAGE_LIMIT = 10

const emptyMeta: PaginationMeta = {
  page: 1,
  limit: PAGE_LIMIT,
  total: 0,
  totalPages: 1,
}

type SellerSalesViewProps = {
  /** "earnings" adds date filters and payout-focused labels. */
  mode?: "sales" | "earnings"
}

export function SellerSalesView({ mode = "sales" }: SellerSalesViewProps = {}) {
  const isEarnings = mode === "earnings"

  const [search, setSearch] = useState("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [page, setPage] = useState(1)
  const [data, setData] = useState<ApiSellerSales | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const debouncedSearch = useDebouncedValue(search, 300)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchSellerSales({
          search: debouncedSearch,
          from,
          to,
          page,
          limit: PAGE_LIMIT,
        })
        if (cancelled) return

        if (page > result.meta.totalPages) {
          setPage(result.meta.totalPages)
          return
        }
        setData(result)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error && err.message === "Session expired"
            ? "Session expired"
            : err instanceof Error
              ? err.message
              : "Couldn't load your sales."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [debouncedSearch, from, to, page, refreshKey])

  const summary = data?.summary
  const items = data?.items ?? []
  const meta = data?.meta ?? emptyMeta

  function summaryValue(value?: number) {
    if (loading) return <Skeleton className="h-7 w-24" />
    if (value === undefined) return "—"
    return formatPrice(value)
  }

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
          {isEarnings ? "Earnings" : "Sales"}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {isEarnings
            ? "Your payout after the 10% platform commission on every paid sale."
            : "Every paid order item from your products, with the 10% platform commission."}
        </p>
      </div>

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

      <section aria-label="Sales totals" className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <StatCard
          label={isEarnings ? "Total Gross Sales" : "Gross Sales"}
          value={summaryValue(summary?.grossSales)}
          icon={TrendingUp}
          accent="brand"
          hint="All paid items"
        />
        <StatCard
          label={isEarnings ? "Platform Commission (10%)" : "Platform Commission"}
          value={summaryValue(summary?.commission)}
          icon={Percent}
          accent="warning"
          hint="10% of gross sales"
        />
        <StatCard
          label={isEarnings ? "Estimated Net Earnings (90%)" : "Net Earnings"}
          value={summaryValue(summary?.netEarnings)}
          icon={Wallet}
          accent="positive"
          hint="90% seller payout"
        />
      </section>

      <section className="rounded-2xl border border-border/70 bg-card p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search by product name or order ID…"
            aria-label="Search sales"
            className="h-10 rounded-xl pr-10 pl-10"
          />
          {search ? (
            <button
              type="button"
              onClick={() => {
                setSearch("")
                setPage(1)
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-ink"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        {isEarnings ? (
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <div>
              <Label htmlFor="sales-from" className="text-xs">
                From
              </Label>
              <Input
                id="sales-from"
                type="date"
                value={from}
                max={to || undefined}
                onChange={(event) => {
                  setFrom(event.target.value)
                  setPage(1)
                }}
                className="mt-1 h-10 rounded-xl"
              />
            </div>

            <div>
              <Label htmlFor="sales-to" className="text-xs">
                To
              </Label>
              <Input
                id="sales-to"
                type="date"
                value={to}
                min={from || undefined}
                onChange={(event) => {
                  setTo(event.target.value)
                  setPage(1)
                }}
                className="mt-1 h-10 rounded-xl"
              />
            </div>

            {from || to ? (
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full text-muted-foreground"
                onClick={() => {
                  setFrom("")
                  setTo("")
                  setPage(1)
                }}
              >
                <RotateCcw className="size-3.5" />
                Clear dates
              </Button>
            ) : null}
          </div>
        ) : null}
      </section>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3, 4].map((index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-border px-6 py-14 text-center">
          <Package className="size-7 text-muted-foreground/60" />
          <p className="text-sm font-medium text-ink">No sales found</p>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            {search.trim() || from || to
              ? "No sales match your filters. Try another product name, order ID or date range."
              : "Paid orders for your products will appear here."}
          </p>
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Purchase date</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Gross sale</TableHead>
                <TableHead>Commission (10%)</TableHead>
                <TableHead>Net earnings (90%)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item, index) => (
                <TableRow key={`${item.orderId}-${item.productId}-${index}`}>
                  <TableCell>
                    <span className="font-mono text-xs text-ink" title={item.orderId}>
                      #{item.orderId.slice(-8)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="size-9 shrink-0 overflow-hidden rounded-lg bg-muted">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
                          <img src={item.image} alt="" className="size-full object-cover" />
                        ) : (
                          <span className="flex size-full items-center justify-center text-muted-foreground">
                            <Package className="size-4" />
                          </span>
                        )}
                      </div>
                      <span className="max-w-48 truncate font-medium">{item.productName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(item.purchasedAt)}
                  </TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell className="font-medium text-ink">
                    {formatPrice(item.grossSale)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    −{formatPrice(item.commission)}
                  </TableCell>
                  <TableCell className="font-medium text-emerald-700">
                    {formatPrice(item.netEarnings)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>
              Page {meta.page} of {meta.totalPages} · {meta.total} sale
              {meta.total === 1 ? "" : "s"}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                disabled={page >= meta.totalPages}
                onClick={() =>
                  setPage((current) => Math.min(meta.totalPages, current + 1))
                }
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
