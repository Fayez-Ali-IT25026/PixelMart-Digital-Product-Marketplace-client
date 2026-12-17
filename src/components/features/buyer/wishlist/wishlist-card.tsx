import Link from "next/link"

import { Loader2, Package, Trash2 } from "lucide-react"

import { StarRating } from "@/components/shared/star-rating"
import { Button, buttonVariants } from "@/components/ui/button"
import type { ApiWishlistItem } from "@/lib/api/client"
import { cn, formatPrice } from "@/lib/utils"

type WishlistCardProps = {
  item: ApiWishlistItem
  removing: boolean
  onRemove: (item: ApiWishlistItem) => void
}

export function WishlistCard({ item, removing, onRemove }: WishlistCardProps) {
  const discounted =
    item.discountPrice != null && item.discountPrice < item.price
  const displayPrice = discounted ? item.discountPrice! : item.price

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
          <img src={item.image} alt={item.name} className="size-full object-cover" />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <Package className="size-8" strokeWidth={1.4} />
          </div>
        )}

        {!item.available ? (
          <span className="absolute top-3 left-3 rounded-full bg-ink/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-paper uppercase backdrop-blur">
            Unavailable
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
          <span className="truncate">{item.category || "Product"}</span>
          <span className="truncate normal-case tracking-normal">{item.sellerName}</span>
        </div>

        <h2 className="mt-2 line-clamp-2 font-heading text-lg font-medium tracking-tight text-ink">
          {item.name}
        </h2>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <StarRating rating={item.ratingAverage} />
          {item.ratingCount > 0 ? (
            <>
              <span className="font-medium text-ink">{item.ratingAverage.toFixed(1)}</span>
              <span>({item.ratingCount})</span>
            </>
          ) : (
            <span>No ratings yet</span>
          )}
        </div>

        {!item.available && item.reason ? (
          <p className="mt-2 text-xs text-destructive">{item.reason}</p>
        ) : null}

        <div className="mt-auto flex items-baseline gap-2 pt-4">
          <span className="text-lg font-semibold text-ink">{formatPrice(displayPrice)}</span>
          {discounted ? (
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(item.price)}
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex gap-2">
          {item.available ? (
            <Link
              href={`/products/${item.productId}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm", className: "flex-1 rounded-full" })
              )}
            >
              View Details
            </Link>
          ) : (
            <Button variant="outline" size="sm" className="flex-1 rounded-full" disabled>
              View Details
            </Button>
          )}

          <Button
            variant="ghost"
            size="sm"
            className="rounded-full text-destructive hover:text-destructive"
            disabled={removing}
            onClick={() => onRemove(item)}
          >
            {removing ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Trash2 className="size-3.5" />
            )}
            Remove
          </Button>
        </div>
      </div>
    </article>
  )
}
