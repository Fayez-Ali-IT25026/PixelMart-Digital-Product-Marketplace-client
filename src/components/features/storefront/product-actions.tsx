"use client"

import { useState } from "react"

import { Check, Heart, ShoppingBag } from "lucide-react"

import { useStore } from "@/components/shared/store-provider"
import { cn } from "@/lib/utils"

export function WishlistButton({ productId }: { productId: string }) {
  const { wishlist, toggleWishlist } = useStore()
  const active = wishlist.includes(productId)

  return (
    <button
      type="button"
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={active}
      onClick={() => toggleWishlist(productId)}
      className={cn(
        "absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-white/80 text-ink shadow-sm backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-white",
        active && "text-brand"
      )}
    >
      <Heart
        className={cn("size-4 transition-transform duration-200", active && "scale-110 fill-current")}
      />
    </button>
  )
}

export function AddToCartButton({
  productId,
  productName,
}: {
  productId: string
  productName: string
}) {
  const { addToCart } = useStore()
  const [added, setAdded] = useState(false)

  function handleAdd() {
    addToCart(productId)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1600)
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      aria-label={`Add ${productName} to cart`}
      className={cn(
        "group/btn absolute right-3 bottom-3 flex h-10 items-center gap-2 rounded-full bg-ink px-3 text-paper shadow-lg shadow-ink/20 transition-all duration-300 hover:bg-brand",
        added && "bg-brand"
      )}
    >
      {added ? <Check className="size-4" /> : <ShoppingBag className="size-4" />}
      <span className="max-w-0 overflow-hidden text-xs font-medium whitespace-nowrap opacity-0 transition-all duration-300 group-hover/btn:max-w-24 group-hover/btn:opacity-100">
        {added ? "Added" : "Add to cart"}
      </span>
    </button>
  )
}
