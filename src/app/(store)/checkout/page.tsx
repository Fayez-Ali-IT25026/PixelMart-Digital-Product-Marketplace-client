"use client"

import { Suspense, useEffect, useState } from "react"

import Link from "next/link"
import { useSearchParams } from "next/navigation"

import { ArrowLeft, CreditCard, Loader2, ShieldAlert, ShoppingBag } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { createOrderCheckoutSession, fetchCheckoutQuote } from "@/lib/api/checkout"
import type { ApiCheckoutQuote } from "@/lib/api/client"
import { authClient } from "@/lib/auth/auth-client"
import { cn, formatPrice } from "@/lib/utils"

function CheckoutContent() {
  const searchParams = useSearchParams()
  const productId = searchParams.get("productId") ?? undefined
  const quantity = Number(searchParams.get("quantity") ?? "1") || 1
  const currentPath = `/checkout${searchParams.toString() ? `?${searchParams.toString()}` : ""}`

  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user?.id

  const [quote, setQuote] = useState<ApiCheckoutQuote | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [creatingSession, setCreatingSession] = useState(false)

  useEffect(() => {
    if (isPending || !userId) return

    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        // The backend rebuilds every price from MongoDB.
        const data = await fetchCheckoutQuote({ productId, quantity })
        if (!cancelled) setQuote(data)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error && err.message === "Session expired"
              ? "Session expired"
              : err instanceof Error
                ? err.message
                : "Couldn't prepare checkout."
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
  }, [isPending, userId, productId, quantity, refreshKey])

  async function handleCheckout() {
    // Also guards double clicks while the first request is in flight.
    if (!quote || creatingSession || !quote.canCheckout || quote.items.length === 0) {
      return
    }

    setCreatingSession(true)
    try {
      // Only ids and quantities - the backend prices and validates the order.
      const { checkoutUrl } = await createOrderCheckoutSession(
        quote.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        }))
      )

      // The cart is intentionally NOT cleared here: it is cleared only after
      // the payment is confirmed by the backend/webhook.
      window.location.assign(checkoutUrl)
    } catch (err) {
      toast.add({
        title: "Couldn't start checkout",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      })
      setCreatingSession(false)
    }
  }

  return (
    <div className="shell py-10 md:py-14">
      <Link
        href={productId ? `/products/${productId}` : "/cart"}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-3.5" />
        {productId ? "Back to product" : "Back to cart"}
      </Link>

      <header className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="font-heading text-3xl font-semibold tracking-[-0.035em] text-ink sm:text-4xl">
          Check<span className="font-display font-normal italic">out</span>
        </h1>
        {quote?.mode === "buy-now" ? (
          <Badge variant="outline" className="rounded-full">
            Buy Now
          </Badge>
        ) : null}
      </header>
      <p className="mt-2 text-sm text-muted-foreground">
        Review your order. Everything is recalculated from current marketplace
        prices.
      </p>

      {isPending || (loading && userId) ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      ) : !userId ? (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border px-6 py-16 text-center">
          <CreditCard className="size-8 text-muted-foreground/60" />
          <p className="text-sm font-medium text-ink">Sign in to check out</p>
          <p className="text-xs text-muted-foreground">
            Your cart and purchase history are tied to your account.
          </p>
          <Link
            href={`/signin?redirect=${encodeURIComponent(currentPath)}`}
            className={cn(buttonVariants({ className: "mt-2 rounded-full" }))}
          >
            Sign in
          </Link>
        </div>
      ) : error ? (
        <div className="mt-8 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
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
      ) : quote ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <section aria-labelledby="checkout-items" className="flex flex-col gap-3">
            <h2 id="checkout-items" className="font-heading text-base font-semibold text-ink">
              Items
            </h2>

            <ul className="flex flex-col gap-3">
              {quote.items.map((item) => (
                <li
                  key={item.productId}
                  className="flex gap-4 rounded-2xl border border-border/70 bg-card p-4"
                >
                  <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
                      <img src={item.image} alt="" className="size-full object-cover" />
                    ) : (
                      <span className="flex size-full items-center justify-center text-muted-foreground">
                        <ShoppingBag className="size-5" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 font-medium text-ink">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.sellerName}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Qty {item.quantity} · {formatPrice(item.effectivePrice)} each
                    </p>
                    {!item.available ? (
                      <p className="mt-1 text-xs text-destructive">{item.reason}</p>
                    ) : null}
                  </div>

                  <p className="font-semibold text-ink">{formatPrice(item.lineTotal)}</p>
                </li>
              ))}
            </ul>
          </section>

          <aside className="h-fit rounded-2xl border border-border/70 bg-card p-5 lg:sticky lg:top-24">
            <h2 className="font-heading text-base font-semibold text-ink">
              Order summary
            </h2>

            <dl className="mt-4 flex flex-col gap-2 text-sm">
              <div className="flex justify-between gap-3 text-muted-foreground">
                <dt>Subtotal ({quote.summary.itemCount} items)</dt>
                <dd>{formatPrice(quote.summary.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3 text-muted-foreground">
                <dt>Discount</dt>
                <dd className="text-emerald-600">
                  {quote.summary.discount > 0
                    ? `−${formatPrice(quote.summary.discount)}`
                    : formatPrice(0)}
                </dd>
              </div>
              <div className="mt-2 flex justify-between gap-3 border-t pt-3 text-base font-semibold text-ink">
                <dt>Total</dt>
                <dd>{formatPrice(quote.summary.finalAmount)}</dd>
              </div>
            </dl>

            {!quote.canCheckout ? (
              <p className="mt-3 rounded-xl border border-destructive/25 bg-destructive/5 p-3 text-xs text-destructive">
                Some items are unavailable. Remove them from your cart before
                continuing.
              </p>
            ) : null}

            <Button
              className="mt-4 w-full rounded-full"
              disabled={!quote.canCheckout || creatingSession}
              onClick={() => void handleCheckout()}
            >
              {creatingSession ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <CreditCard className="size-4" />
              )}
              {creatingSession ? "Redirecting to Stripe…" : "Proceed to payment"}
            </Button>

            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              You&apos;ll be redirected to Stripe&apos;s secure checkout. Your cart
              is cleared only after the payment is confirmed.
            </p>
          </aside>
        </div>
      ) : null}
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <main id="main" className="flex-1">
      <Suspense
        fallback={
          <div className="shell py-10">
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        }
      >
        <CheckoutContent />
      </Suspense>
    </main>
  )
}
