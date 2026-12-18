"use client"

import { useEffect, useState } from "react"

import { Loader2 } from "lucide-react"

import { OrderStatusBadge } from "@/components/shared/order-status-badge"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { fetchAdminPayment } from "@/lib/api/admin-payments"
import type { ApiAdminPaymentDetails } from "@/lib/api/client"
import { formatDate, formatPrice } from "@/lib/utils"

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

type PaymentDetailsDialogProps = {
  orderId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PaymentDetailsDialog({
  orderId,
  open,
  onOpenChange,
}: PaymentDetailsDialogProps) {
  const [payment, setPayment] = useState<ApiAdminPaymentDetails | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !orderId) return
    const id = orderId

    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      setPayment(null)
      try {
        const data = await fetchAdminPayment(id)
        if (!cancelled) setPayment(data)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Couldn't load this payment")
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
          <DialogTitle className="text-base font-semibold">
            Payment details
          </DialogTitle>
          <DialogDescription>
            Transaction and gateway validation information.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
            <span className="sr-only">Loading payment…</span>
          </div>
        ) : error ? (
          <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </p>
        ) : payment ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="outline" className="rounded-full">
                {payment.gateway}
              </Badge>
              <OrderStatusBadge status={payment.status} />
            </div>

            <dl className="grid grid-cols-2 gap-4">
              <Detail
                label="Transaction ID"
                value={
                  <span className="font-mono text-[11px]">
                    {payment.transactionId || "Not recorded"}
                  </span>
                }
              />
              <Detail
                label="Order ID"
                value={<span className="font-mono text-[11px]">{payment.orderId}</span>}
              />
              <Detail label="Buyer" value={payment.buyerName} />
              <Detail label="Buyer email" value={payment.buyerEmail || "Not recorded"} />
              <Detail label="Amount" value={formatPrice(payment.amount)} />
              <Detail label="Currency" value={payment.currency} />
              <Detail label="Created" value={formatDate(payment.createdAt)} />
              <Detail
                label="Validated"
                value={
                  payment.validatedAt
                    ? formatDate(payment.validatedAt)
                    : "Not validated"
                }
              />
              <Detail
                label="Payment intent"
                value={
                  <span className="font-mono text-[11px]">
                    {payment.paymentIntentId ?? "Not recorded"}
                  </span>
                }
              />
              <Detail
                label="Checkout session"
                value={
                  <span className="font-mono text-[11px]">
                    {payment.checkoutSessionId ?? "Not recorded"}
                  </span>
                }
              />
            </dl>

            <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
              <h3 className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Order items
              </h3>

              <ul className="mt-2 divide-y divide-border/70">
                {payment.items.map((item, index) => (
                  <li
                    key={`${item.productId}-${index}`}
                    className="flex items-center justify-between gap-3 py-2 text-sm"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-ink">{item.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatPrice(item.price)} × {item.quantity}
                      </span>
                    </span>
                    <span className="shrink-0 font-medium text-ink">
                      {formatPrice(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-2 flex flex-col gap-1 border-t pt-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <dt>Subtotal</dt>
                  <dd>{formatPrice(payment.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <dt>Discount</dt>
                  <dd>
                    {payment.discount > 0
                      ? `−${formatPrice(payment.discount)}`
                      : formatPrice(0)}
                  </dd>
                </div>
                <div className="flex justify-between font-semibold text-ink">
                  <dt>Total</dt>
                  <dd>{formatPrice(payment.total)}</dd>
                </div>
              </dl>
            </div>

            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Card details are handled by Stripe and are never stored by
              PIXELMART. Validation comes from the signed Stripe webhook - admins
              cannot mark a payment as paid manually.
            </p>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
