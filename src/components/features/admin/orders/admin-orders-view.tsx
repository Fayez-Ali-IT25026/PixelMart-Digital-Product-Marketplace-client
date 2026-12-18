"use client"

import { useEffect, useState } from "react"

import { Package, Search, ShieldAlert, X } from "lucide-react"

import { OrderDetailsDialog } from "@/components/features/admin/orders/order-details-dialog"
import { OrderStatusBadge } from "@/components/shared/order-status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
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
import { fetchAdminOrders } from "@/lib/api/admin-orders"
import type { ApiAdminOrder, ApiOrderStatus, PaginationMeta } from "@/lib/api/client"
import { formatDate, formatPrice } from "@/lib/utils"

const PAGE_LIMIT = 10

type StatusFilter = ApiOrderStatus | "all"

const emptyMeta: PaginationMeta = {
  page: 1,
  limit: PAGE_LIMIT,
  total: 0,
  totalPages: 1,
}

function PurchasedProducts({ order }: { order: ApiAdminOrder }) {
  const visible = order.items.slice(0, 2)
  const rest = order.items.length - visible.length

  return (
    <div className="max-w-56">
      {visible.map((item, index) => (
        <p key={`${item.productId}-${index}`} className="truncate text-sm">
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

export function AdminOrdersView() {
  const [orders, setOrders] = useState<ApiAdminOrder[]>([])
  const [meta, setMeta] = useState<PaginationMeta>(emptyMeta)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [detailsOrderId, setDetailsOrderId] = useState<string | null>(null)

  const debouncedSearch = useDebouncedValue(search, 300)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchAdminOrders({
          search: debouncedSearch,
          status,
          page,
          limit: PAGE_LIMIT,
        })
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
              : "Couldn't load orders."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [debouncedSearch, status, page, refreshKey])

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
          Orders
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Every order placed on PIXELMART, with buyer and payment state.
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

      <section className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search by order ID or buyer email…"
            aria-label="Search orders"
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

        <NativeSelect
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as StatusFilter)
            setPage(1)
          }}
          aria-label="Filter by order status"
          className="w-full sm:w-44 [&>select]:h-10 [&>select]:rounded-xl"
        >
          <NativeSelectOption value="all">All statuses</NativeSelectOption>
          <NativeSelectOption value="pending">Pending</NativeSelectOption>
          <NativeSelectOption value="paid">Paid</NativeSelectOption>
          <NativeSelectOption value="cancelled">Cancelled</NativeSelectOption>
          <NativeSelectOption value="refunded">Refunded</NativeSelectOption>
        </NativeSelect>
      </section>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3, 4].map((index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-12 text-sm text-muted-foreground">
          <Package className="size-6" />
          No orders found
          {search.trim() || status !== "all"
            ? " - try adjusting your filters."
            : "."}
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Buyer name</TableHead>
                <TableHead>Buyer email</TableHead>
                <TableHead>Purchased products</TableHead>
                <TableHead>Total amount</TableHead>
                <TableHead>Order status</TableHead>
                <TableHead>Order date</TableHead>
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
                  <TableCell className="font-medium">{order.buyerName}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {order.buyerEmail || "—"}
                  </TableCell>
                  <TableCell>
                    <PurchasedProducts order={order} />
                  </TableCell>
                  <TableCell className="font-medium text-ink">
                    {formatPrice(order.total)}
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      onClick={() => setDetailsOrderId(order.id)}
                    >
                      View Details
                    </Button>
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

      <OrderDetailsDialog
        orderId={detailsOrderId}
        open={detailsOrderId !== null}
        onOpenChange={(open) => {
          if (!open) setDetailsOrderId(null)
        }}
      />
    </div>
  )
}
