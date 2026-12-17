"use client"

import { useRouter } from "next/navigation"

import { Loader2, ShoppingBag, Zap } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth/auth-client"

type ProductPurchaseActionsProps = {
  productId: string
  sellerId: string
  stock: number
}

/**
 * Buy Now / Add to Cart entry points.
 * Guests are sent to sign-in with a return path; the cart itself is the next
 * stage, so no temporary cart is created here.
 */
export function ProductPurchaseActions({
  productId,
  sellerId,
  stock,
}: ProductPurchaseActionsProps) {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user

  const isOwner = Boolean(user && user.id === sellerId)
  const outOfStock = stock <= 0

  function handlePurchase(action: "buy" | "cart") {
    if (!user) {
      const destination = `/products/${productId}`
      router.push(`/signin?redirect=${encodeURIComponent(destination)}`)
      return
    }

    toast.add({
      title: action === "buy" ? "Checkout is coming soon" : "Cart is coming soon",
      description:
        "The cart and checkout stage is next - nothing was added to an order.",
      type: "info",
    })
  }

  return (
    <div className="mt-5">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          className="h-11 flex-1 rounded-full"
          disabled={isPending || outOfStock || isOwner}
          onClick={() => handlePurchase("buy")}
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Zap className="size-4" />
          )}
          Buy Now
        </Button>
        <Button
          variant="outline"
          className="h-11 flex-1 rounded-full"
          disabled={isPending || outOfStock || isOwner}
          onClick={() => handlePurchase("cart")}
        >
          <ShoppingBag className="size-4" />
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
