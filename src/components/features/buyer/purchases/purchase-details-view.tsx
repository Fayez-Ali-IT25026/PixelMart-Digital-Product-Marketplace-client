"use client"

import { useEffect, useState } from "react"

import Link from "next/link"

import { ArrowLeft, Package, ShieldAlert } from "lucide-react"

import {
  OrderStatusBadge,
  paymentStatusOf,
} from "@/components/shared/order-status-badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiBuyerOrder } from "@/lib/api/client"
import { fetchMyOrder } from "@/lib/api/orders"
import { cn, formatDate, formatPrice } from "@/lib/utils"

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm text-ink">{value}</dd>
    </div>
  )
}

export function PurchaseDetailsView({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<ApiBuyerOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchMyOrder(orderId)
        if (!cancelled) setOrder(data)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error && err.message === "Session expired"
              ? "Session expired"
              : err instanceof Error
                ? err.message
                : "Couldn't load this order."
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
  }, [orderId, refreshKey])

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <Link
        href="/dashboard/buyer/purchases"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-3.5" />
        Back to purchases
      </Link>

      {loading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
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
      ) : order ? (
        <>
          <section className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Order
                </p>
                <h1 className="mt-1 font-mono text-lg font-semibold break-all text-ink">
                  {order.id}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Purchased {formatDate(order.createdAt)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <OrderStatusBadge status={paymentStatusOf(order)} />
                <OrderStatusBadge status={order.status} />
              </div>
            </div>
          </section>

          <section aria-labelledby="purchased-items" className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6">
            <h2 id="purchased-items" className="font-heading text-base font-semibold text-ink">
              Purchased products
            </h2>

            <ul className="mt-3 flex flex-col divide-y divide-border/70">
              {order.items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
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
                      {formatPrice(item.price)} × {item.quantity}
                    </p>
                  </div>

                  <p className="text-sm font-medium text-ink">
                    {formatPrice(item.lineTotal)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 flex flex-col gap-2 border-t pt-4 text-sm">
              <div className="flex justify-between gap-3 text-muted-foreground">
                <dt>Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3 text-muted-foreground">
                <dt>Discount</dt>
                <dd className="text-emerald-600">
                  {order.discount > 0 ? `−${formatPrice(order.discount)}` : formatPrice(0)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 text-base font-semibold text-ink">
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="payment-info" className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6">
            <h2 id="payment-info" className="font-heading text-base font-semibold text-ink">
              Payment information
            </h2>

            <dl className="mt-3 divide-y divide-border/70 overflow-hidden rounded-xl border border-border/70">
              <DetailRow
                label="Transaction ID"
                value={
                  <span className="font-mono text-xs break-all">
                    {order.stripePaymentIntentId ?? "Not recorded"}
                  </span>
                }
              />
              <DetailRow
                label="Payment method"
                value="Not recorded"
              />
              <DetailRow
                label="Payment date"
                value={order.paidAt ? formatDate(order.paidAt) : "Not paid yet"}
              />
              <DetailRow label="Currency" value={order.currency} />
            </dl>

            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              Card details are handled by Stripe and are never stored by
              PIXELMART.
            </p>
          </section>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/products"
              className={cn(buttonVariants({ variant: "outline", className: "rounded-full" }))}
            >
              Continue shopping
            </Link>
          </div>
        </>
      ) : null}
    </div>
  )
}
