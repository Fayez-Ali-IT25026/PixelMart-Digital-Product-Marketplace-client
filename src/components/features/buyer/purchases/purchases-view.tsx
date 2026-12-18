"use client"

import { useEffect, useState } from "react"

import Link from "next/link"

import { Package, ShieldAlert } from "lucide-react"

import {
  OrderStatusBadge,
  paymentStatusOf,
} from "@/components/shared/order-status-badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { ApiBuyerOrder, PaginationMeta } from "@/lib/api/client"
import { fetchMyOrders } from "@/lib/api/orders"
import { cn, formatDate, formatPrice } from "@/lib/utils"

const PAGE_LIMIT = 10

const emptyMeta: PaginationMeta = {
  page: 1,
  limit: PAGE_LIMIT,
  total: 0,
  totalPages: 1,
}

function PurchasedProducts({ order }: { order: ApiBuyerOrder }) {
  const visible = order.items.slice(0, 2)
  const rest = order.items.length - visible.length

  return (
    <div className="max-w-56">
      {visible.map((item) => (
        <p key={item.productId} className="truncate text-sm">
          {item.name}{" "}
          <span className="text-muted-foreground">× {item.quantity}</span>
        </p>
      ))}
      {rest > 0 ? (
        <p className="text-xs text-muted-foreground">+{rest} more</p>
      ) : null}
    </div>
  )
}

export function PurchasesView() {
  const [orders, setOrders] = useState<ApiBuyerOrder[]>([])
  const [meta, setMeta] = useState<PaginationMeta>(emptyMeta)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchMyOrders(page, PAGE_LIMIT)
        if (cancelled) return

        if (page > result.meta.totalPages) {
          setPage(result.meta.totalPages)
          return
        }

        setOrders(result.orders)
        setMeta(result.meta)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error && err.message === "Session expired"
            ? "Session expired"
            : err instanceof Error
              ? err.message
              : "Couldn't load your purchases."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [page, refreshKey])

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
          My Purchases
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Every order tied to your account.
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : error ? (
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
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border px-6 py-16 text-center">
          <Package className="size-8 text-muted-foreground/60" />
          <p className="text-sm font-medium text-ink">No purchases yet</p>
          <p className="text-xs text-muted-foreground">
            Orders you complete will appear here.
          </p>
          <Link
            href="/products"
            className={cn(buttonVariants({ variant: "outline", className: "mt-2 rounded-full" }))}
          >
            Explore products
          </Link>
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Purchase date</TableHead>
                <TableHead>Purchased products</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Order status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <span
                      className="font-mono text-xs text-ink"
                      title={order.id}
                    >
                      #{order.id.slice(-8)}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </TableCell>
                  <TableCell>
                    <PurchasedProducts order={order} />
                  </TableCell>
                  <TableCell className="font-medium text-ink">
                    {formatPrice(order.total)}
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={paymentStatusOf(order)} />
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/dashboard/buyer/purchases/${order.id}`}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm", className: "rounded-full" })
                      )}
                    >
                      View Details
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>
              Page {meta.page} of {meta.totalPages} · {meta.total} order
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
