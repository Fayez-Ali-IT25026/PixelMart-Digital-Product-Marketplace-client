"use client"

import { useState } from "react"

import Link from "next/link"

import { Heart, ShieldAlert } from "lucide-react"

import { WishlistCard } from "@/components/features/buyer/wishlist/wishlist-card"
import { useWishlist } from "@/components/shared/wishlist-provider"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiWishlistItem } from "@/lib/api/client"
import { cn } from "@/lib/utils"

export function WishlistView() {
  const { items, loading, error, pendingId, remove, refresh } = useWishlist()
  const [removeTarget, setRemoveTarget] = useState<ApiWishlistItem | null>(null)

  const showSkeleton = loading && items.length === 0

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
          Wishlist
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Products you saved for later. {items.length > 0 ? `${items.length} saved.` : ""}
        </p>
      </div>

      {showSkeleton ? (
        <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="flex flex-col gap-3">
              <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-9 w-full rounded-full" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          {error}
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto rounded-full"
            onClick={() => void refresh()}
          >
            Retry
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border px-6 py-16 text-center">
          <Heart className="size-8 text-muted-foreground/60" />
          <p className="text-sm font-medium text-ink">Your wishlist is empty</p>
          <p className="text-xs text-muted-foreground">
            Tap the heart on any product to save it here.
          </p>
          <Link
            href="/products"
            className={cn(buttonVariants({ variant: "outline", className: "mt-2 rounded-full" }))}
          >
            Explore products
          </Link>
        </div>
      ) : (
        <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <WishlistCard
              key={item.productId}
              item={item}
              removing={pendingId === item.productId}
              onRemove={setRemoveTarget}
            />
          ))}
        </div>
      )}

      <AlertDialog
        open={removeTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove from wishlist?</AlertDialogTitle>
            <AlertDialogDescription>
              {removeTarget
                ? `"${removeTarget.name}" will be removed from your saved products.`
                : "This product will be removed from your saved products."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                if (!removeTarget) return
                const productId = removeTarget.productId
                setRemoveTarget(null)
                void remove(productId)
              }}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
