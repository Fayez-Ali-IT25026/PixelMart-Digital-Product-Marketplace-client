"use client"

import { useRouter } from "next/navigation"

import { Heart, Loader2 } from "lucide-react"

import { useWishlist } from "@/components/shared/wishlist-provider"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth/auth-client"
import { cn } from "@/lib/utils"

type WishlistButtonProps = {
  productId: string
  variant?: "icon" | "button"
  className?: string
}

/** Shared wishlist control used on product cards and product details. */
export function WishlistButton({
  productId,
  variant = "icon",
  className,
}: WishlistButtonProps) {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()
  const wishlist = useWishlist()

  const user = session?.user
  // Wishlist is a buyer feature - sellers and admins never see the control.
  if (!isPending && user && user.role !== "buyer") return null

  const saved = wishlist.isWishlisted(productId)
  const pending = wishlist.pendingId === productId

  function handleClick() {
    if (!user) {
      // Read the URL at click time instead of usePathname(), which would
      // require another Suspense boundary on dynamic routes.
      const destination = window.location.pathname + window.location.search
      router.push(`/signin?redirect=${encodeURIComponent(destination)}`)
      return
    }
    void wishlist.toggle(productId)
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={saved}
        className={cn(
          "flex size-9 items-center justify-center rounded-full bg-white/85 text-ink shadow-sm backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-white disabled:opacity-70",
          saved && "text-brand",
          className
        )}
      >
        {pending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Heart className={cn("size-4", saved && "fill-current")} />
        )}
      </button>
    )
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={handleClick}
      disabled={pending}
      className={cn("rounded-full", className)}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Heart className={cn("size-4", saved && "fill-current text-brand")} />
      )}
      {saved ? "Saved to wishlist" : "Save to wishlist"}
    </Button>
  )
}
