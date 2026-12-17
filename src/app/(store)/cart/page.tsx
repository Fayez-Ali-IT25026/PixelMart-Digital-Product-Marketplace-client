"use client"

import { useEffect, useState } from "react"

import Link from "next/link"

import {
  Loader2,
  Minus,
  Plus,
  ShieldAlert,
  ShoppingBag,
  Trash2,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import {
  clearCart,
  fetchCart,
  removeCartItem,
  updateCartItem,
} from "@/lib/api/cart"
import type { ApiCart, ApiCartItem } from "@/lib/api/client"
import { authClient } from "@/lib/auth/auth-client"
import { cn, formatPrice } from "@/lib/utils"

export default function CartPage() {
  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user?.id

  const [cart, setCart] = useState<ApiCart | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [clearing, setClearing] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (isPending || !userId) return

    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchCart()
        if (!cancelled) setCart(data)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error && err.message === "Session expired"
              ? "Session expired"
              : err instanceof Error
                ? err.message
                : "Couldn't load your cart."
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
  }, [isPending, userId, refreshKey])

  async function handleQuantity(item: ApiCartItem, next: number) {
    if (busyId || next < 1 || next > item.stock) return
    setBusyId(item.productId)
    try {
      setCart(await updateCartItem(item.productId, next))
    } catch (err) {
      toast.add({
        title: "Couldn't update quantity",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      })
    } finally {
      setBusyId(null)
    }
  }

  async function handleRemove(item: ApiCartItem) {
    if (busyId) return
    setBusyId(item.productId)
    try {
      setCart(await removeCartItem(item.productId))
      toast.add({ title: "Removed from cart", description: item.name, type: "success" })
    } catch (err) {
      toast.add({
        title: "Couldn't remove item",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      })
    } finally {
      setBusyId(null)
    }
  }

  async function handleClear() {
    if (clearing) return
    setClearing(true)
    try {
      setCart(await clearCart())
      toast.add({ title: "Cart cleared", type: "success" })
    } catch (err) {
      toast.add({
        title: "Couldn't clear the cart",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      })
    } finally {
      setClearing(false)
    }
  }

  const items = cart?.items ?? []
  const summary = cart?.summary ?? {
    itemCount: 0,
    subtotal: 0,
    discount: 0,
    finalAmount: 0,
  }
  const canCheckout = items.length > 0 && items.every((item) => item.available)

  return (
    <main id="main" className="flex-1">
      <div className="shell py-10 md:py-14">
        <header>
          <h1 className="font-heading text-3xl font-semibold tracking-[-0.035em] text-ink sm:text-4xl">
            Shopping{" "}
            <span className="font-display font-normal italic">cart</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Prices are always recalculated from the marketplace at checkout.
          </p>
        </header>

        {isPending || (loading && userId) ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            <div className="flex flex-col gap-3">
              {[0, 1, 2].map((index) => (
                <Skeleton key={index} className="h-32 w-full rounded-2xl" />
              ))}
            </div>
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        ) : !userId ? (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border px-6 py-16 text-center">
            <ShoppingBag className="size-8 text-muted-foreground/60" />
            <p className="text-sm font-medium text-ink">Sign in to use your cart</p>
            <p className="text-xs text-muted-foreground">
              Your cart is saved to your account, not this browser.
            </p>
            <Link
              href="/signin?redirect=%2Fcart"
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
        ) : items.length === 0 ? (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border px-6 py-16 text-center">
            <ShoppingBag className="size-8 text-muted-foreground/60" />
            <p className="text-sm font-medium text-ink">Your cart is empty</p>
            <p className="text-xs text-muted-foreground">
              Approved products you add will appear here.
            </p>
            <Link
              href="/products"
              className={cn(buttonVariants({ variant: "outline", className: "mt-2 rounded-full" }))}
            >
              Explore products
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            <ul className="flex flex-col gap-3">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex gap-4 rounded-2xl border border-border/70 bg-card p-4"
                >
                  <Link
                    href={`/products/${item.productId}`}
                    className="size-20 shrink-0 overflow-hidden rounded-xl bg-muted"
                  >
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
                      <img src={item.image} alt="" className="size-full object-cover" />
                    ) : (
                      <span className="flex size-full items-center justify-center text-muted-foreground">
                        <ShoppingBag className="size-5" />
                      </span>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.productId}`}
                      className="line-clamp-1 font-medium text-ink hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{item.sellerName}</p>
                    {!item.available ? (
                      <p className="mt-1 text-xs text-destructive">{item.reason}</p>
                    ) : null}

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <div className="flex items-center rounded-full border border-border">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="rounded-full"
                          aria-label="Decrease quantity"
                          disabled={item.quantity <= 1 || busyId === item.productId}
                          onClick={() => void handleQuantity(item, item.quantity - 1)}
                        >
                          <Minus className="size-3.5" />
                        </Button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="rounded-full"
                          aria-label="Increase quantity"
                          disabled={
                            item.quantity >= item.stock || busyId === item.productId
                          }
                          onClick={() => void handleQuantity(item, item.quantity + 1)}
                        >
                          <Plus className="size-3.5" />
                        </Button>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-full text-destructive hover:text-destructive"
                        disabled={busyId === item.productId}
                        onClick={() => void handleRemove(item)}
                      >
                        {busyId === item.productId ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="size-3.5" />
                        )}
                        Remove
                      </Button>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold text-ink">
                      {formatPrice(item.lineTotal)}
                    </p>
                    {item.discountPrice !== null ? (
                      <p className="text-xs text-muted-foreground line-through">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>

            <aside className="h-fit rounded-2xl border border-border/70 bg-card p-5 lg:sticky lg:top-24">
              <h2 className="font-heading text-base font-semibold text-ink">
                Order summary
              </h2>

              <dl className="mt-4 flex flex-col gap-2 text-sm">
                <div className="flex justify-between gap-3 text-muted-foreground">
                  <dt>Subtotal ({summary.itemCount} items)</dt>
                  <dd>{formatPrice(summary.subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-3 text-muted-foreground">
                  <dt>Discount</dt>
                  <dd className="text-emerald-600">
                    {summary.discount > 0 ? `−${formatPrice(summary.discount)}` : formatPrice(0)}
                  </dd>
                </div>
                <div className="mt-2 flex justify-between gap-3 border-t pt-3 text-base font-semibold text-ink">
                  <dt>Total</dt>
                  <dd>{formatPrice(summary.finalAmount)}</dd>
                </div>
              </dl>

              {canCheckout ? (
                <Link
                  href="/checkout"
                  className={cn(buttonVariants({ className: "mt-4 w-full rounded-full" }))}
                >
                  Proceed to checkout
                </Link>
              ) : (
                <>
                  <Button className="mt-4 w-full rounded-full" disabled>
                    Proceed to checkout
                  </Button>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Remove unavailable items before checking out.
                  </p>
                </>
              )}

              <Button
                variant="ghost"
                size="sm"
                className="mt-2 w-full rounded-full text-muted-foreground"
                onClick={() => void handleClear()}
                disabled={clearing}
              >
                {clearing ? <Loader2 className="size-3.5 animate-spin" /> : null}
                Clear cart
              </Button>
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}
