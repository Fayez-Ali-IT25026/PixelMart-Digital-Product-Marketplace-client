"use client"

import { useEffect, useState } from "react"

import { Clock3, Loader2, Package } from "lucide-react"

import {
  OrderStatusBadge,
  paymentStatusOf,
} from "@/components/shared/order-status-badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { fetchAdminOrder } from "@/lib/api/admin-orders"
import type { ApiAdminOrder } from "@/lib/api/client"
import { formatDate, formatPrice, getInitials } from "@/lib/utils"

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm break-words text-ink">{value}</dd>
    </div>
  )
}

function TimelineRow({ label, value }: { label: string; value: string | null }) {
  return (
    <li className="flex items-start gap-2.5">
      <Clock3 className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
      <div>
        <p className="text-xs font-medium text-ink">{label}</p>
        <p className="text-[11px] text-muted-foreground">
          {value ? formatDate(value) : "Not recorded"}
        </p>
      </div>
    </li>
  )
}

type OrderDetailsDialogProps = {
  orderId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function OrderDetailsDialog({
  orderId,
  open,
  onOpenChange,
}: OrderDetailsDialogProps) {
  const [order, setOrder] = useState<ApiAdminOrder | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !orderId) return
    const id = orderId

    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      setOrder(null)
      try {
        const data = await fetchAdminOrder(id)
        if (!cancelled) setOrder(data)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Couldn't load this order")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [open, orderId])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">Order details</DialogTitle>
          <DialogDescription>
            Complete order record, buyer and payment information.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
            <span className="sr-only">Loading order…</span>
          </div>
        ) : error ? (
          <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </p>
        ) : order ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-muted-foreground" title={order.id}>
                #{order.id.slice(-8)}
              </span>
              <div className="flex flex-wrap gap-2">
                <OrderStatusBadge status={order.status} />
                <OrderStatusBadge status={paymentStatusOf(order)} />
              </div>
            </div>

            <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
              <h3 className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Buyer
              </h3>
              <div className="mt-2 flex items-center gap-3">
                <Avatar className="size-9">
                  <AvatarFallback className="bg-ink text-[10px] font-semibold text-paper">
                    {getInitials(order.buyerName)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{order.buyerName}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {order.buyerEmail || "No email recorded"}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
              <h3 className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Purchased products
              </h3>
              <ul className="mt-2 divide-y divide-border/70">
                {order.items.map((item, index) => (
                  <li
                    key={`${item.productId}-${index}`}
                    className="flex items-center gap-3 py-2 first:pt-0 last:pb-0"
                  >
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
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-ink">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatPrice(item.price)} × {item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-medium text-ink">
                      {formatPrice(item.lineTotal)}
                    </p>
                  </li>
                ))}
              </ul>

              <dl className="mt-2 flex flex-col gap-1 border-t pt-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <dt>Subtotal</dt>
                  <dd>{formatPrice(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <dt>Discount</dt>
                  <dd>
                    {order.discount > 0
                      ? `−${formatPrice(order.discount)}`
                      : formatPrice(0)}
                  </dd>
                </div>
                <div className="flex justify-between font-semibold text-ink">
                  <dt>Total</dt>
                  <dd>{formatPrice(order.total)}</dd>
                </div>
              </dl>
            </div>

            <dl className="grid grid-cols-2 gap-4">
              <Detail label="Order status" value={<OrderStatusBadge status={order.status} />} />
              <Detail
                label="Payment status"
                value={<OrderStatusBadge status={paymentStatusOf(order)} />}
              />
              <Detail label="Currency" value={order.currency} />
              <Detail label="Total amount" value={formatPrice(order.total)} />
              <Detail
                label="Payment intent"
                value={
                  <span className="font-mono text-[11px]">
                    {order.stripePaymentIntentId ?? "Not recorded"}
                  </span>
                }
              />
              <Detail
                label="Checkout session"
                value={
                  <span className="font-mono text-[11px]">
                    {order.stripeCheckoutSessionId ?? "Not recorded"}
                  </span>
                }
              />
            </dl>

            <div>
              <h3 className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Activity
              </h3>
              <ul className="mt-2 flex flex-col gap-2">
                <TimelineRow label="Order created" value={order.createdAt} />
                <TimelineRow label="Payment validated" value={order.paidAt} />
                <TimelineRow label="Last updated" value={order.updatedAt} />
              </ul>
              <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                Payment validation comes from the signed Stripe webhook. Admins
                cannot mark an order as paid manually.
              </p>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
