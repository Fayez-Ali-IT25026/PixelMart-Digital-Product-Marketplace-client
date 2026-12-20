import Link from "next/link"

import { Package } from "lucide-react"

import { StarRating } from "@/components/shared/star-rating"
import { WishlistButton } from "@/components/shared/wishlist-button"
import { buttonVariants } from "@/components/ui/button"
import type { PublicApiProduct } from "@/lib/api/client"
import { formatPrice } from "@/lib/utils"

/** Marketplace card for an approved product from the public API. */
export function ExploreProductCard({ product }: { product: PublicApiProduct }) {
  const image = product.images[0]
  const discounted =
    product.discountPrice != null && product.discountPrice < product.price
  const displayPrice = discounted ? product.discountPrice! : product.price
  const discountPercent = discounted
    ? Math.round((1 - product.discountPrice! / product.price) * 100)
    : null

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border/70 bg-card transition-shadow duration-300 hover:shadow-xl hover:shadow-ink/5">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
          <img
            src={image}
            alt={product.name}
            className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <Package className="size-8" strokeWidth={1.4} />
          </div>
        )}

        {discountPercent ? (
          <span className="absolute top-3 left-3 rounded-full bg-ink/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-paper uppercase backdrop-blur">
            −{discountPercent}%
          </span>
        ) : null}

        {product.fileType ? (
          <span className="absolute bottom-3 left-3 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-ink backdrop-blur">
            {product.fileType}
          </span>
        ) : null}

        <WishlistButton productId={product.id} className="absolute top-3 right-3" />
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
          <span className="truncate">{product.category}</span>
          <span className="truncate normal-case tracking-normal">{product.sellerName}</span>
        </div>

        <h2 className="mt-2 line-clamp-2 font-heading text-lg font-medium tracking-tight text-ink">
          {product.name}
        </h2>

        {product.shortDescription ? (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {product.shortDescription}
          </p>
        ) : null}

        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <StarRating rating={product.ratingAverage} />
          {product.ratingCount > 0 ? (
            <>
              <span className="font-medium text-ink">
                {product.ratingAverage.toFixed(1)}
              </span>
              <span>({product.ratingCount})</span>
            </>
          ) : (
            <span>No ratings yet</span>
          )}
        </div>

        <div className="mt-auto flex items-baseline gap-2 pt-4">
          <span className="text-lg font-semibold text-ink">
            {formatPrice(displayPrice)}
          </span>
          {discounted ? (
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(product.price)}
            </span>
          ) : null}
        </div>

        <Link
          href={`/products/${product.id}`}
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "mt-3 w-full rounded-full",
          })}
        >
          View Details
        </Link>
      </div>
    </article>
  )
}
