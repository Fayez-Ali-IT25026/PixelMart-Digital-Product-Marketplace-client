"use client"

import { useState } from "react"

import { useRouter } from "next/navigation"

import { Loader2, ShoppingBag, Zap } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { addCartItem } from "@/lib/api/cart"
import { buyNow } from "@/lib/api/checkout"
import { authClient } from "@/lib/auth/auth-client"

type ProductPurchaseActionsProps = {
  productId: string
  sellerId: string
  stock: number
}

type PendingAction = "buy" | "cart"

/**
 * Buy Now / Add to Cart. Guests are sent to sign-in with a return path;
 * prices and availability are always re-validated by the backend.
 */
export function ProductPurchaseActions({
  productId,
  sellerId,
  stock,
}: ProductPurchaseActionsProps) {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const [pending, setPending] = useState<PendingAction | null>(null)

  const user = session?.user
  const isOwner = Boolean(user && user.id === sellerId)
  const outOfStock = stock <= 0

  async function handlePurchase(action: PendingAction) {
    if (!user) {
      const destination = `/products/${productId}`
      router.push(`/signin?redirect=${encodeURIComponent(destination)}`)
      return
    }
    if (pending) return

    setPending(action)
    try {
      if (action === "buy") {
        const result = await buyNow(productId)
        router.push(result.checkoutPath)
        return
      }

      await addCartItem(productId)
      toast.add({
        title: "Added to cart",
        description: "Open your cart to review it before checkout.",
        type: "success",
      })
    } catch (error) {
      toast.add({
        title: action === "buy" ? "Couldn't start checkout" : "Couldn't add to cart",
        description: error instanceof Error ? error.message : "Please try again.",
        type: "error",
      })
    } finally {
      setPending(null)
    }
  }

  const disabled = Boolean(pending) || isPending || outOfStock || isOwner

  return (
    <div className="mt-5">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          className="h-11 flex-1 rounded-full"
          disabled={disabled}
          onClick={() => void handlePurchase("buy")}
        >
          {pending === "buy" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Zap className="size-4" />
          )}
          Buy Now
        </Button>
        <Button
          variant="outline"
          className="h-11 flex-1 rounded-full"
          disabled={disabled}
          onClick={() => void handlePurchase("cart")}
        >
          {pending === "cart" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <ShoppingBag className="size-4" />
          )}
          Add to Cart
        </Button>
      </div>

      {isOwner ? (
        <p className="mt-2 text-xs text-muted-foreground">
          You can&apos;t purchase your own product.
        </p>
      ) : outOfStock ? (
        <p className="mt-2 text-xs text-muted-foreground">This product is out of stock.</p>
      ) : !user ? (
        <p className="mt-2 text-xs text-muted-foreground">
          You&apos;ll be asked to sign in before purchasing.
        </p>
      ) : null}
    </div>
  )
}
