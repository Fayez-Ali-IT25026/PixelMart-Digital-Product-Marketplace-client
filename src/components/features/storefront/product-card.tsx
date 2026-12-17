import { ProductArt } from "@/components/features/storefront/product-art"
import { AddToCartButton, WishlistButton } from "@/components/features/storefront/product-actions"
import { StarRating } from "@/components/shared/star-rating"
import type { Product } from "@/lib/data/products"
import { formatPrice } from "@/lib/utils"

export function ProductCard({ product }: { product: Product }) {
  const discount = product.compareAt
    ? Math.round((1 - product.price / product.compareAt) * 100)
    : null

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
        <ProductArt
          glyph={product.glyph}
          tone={product.tone}
          caption={`PM / ${product.id.slice(0, 4)}`}
          className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />

        {product.badge ? (
          <span className="absolute top-3 left-3 rounded-full bg-ink/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-paper uppercase backdrop-blur">
            {product.badge}
          </span>
        ) : null}

        <WishlistButton productId={product.id} />
        <AddToCartButton productId={product.id} productName={product.name} />
      </div>

      <div className="mt-4 flex flex-col gap-1.5 px-0.5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[15px] font-medium tracking-tight text-ink">
            {product.name}
          </h3>
          <span className="shrink-0 text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            {product.category}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">{product.blurb}</p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <StarRating rating={product.rating} />
          <span className="font-medium text-ink">{product.rating}</span>
          <span>({product.reviews.toLocaleString("en-US")})</span>
        </div>
        <div className="mt-0.5 flex items-baseline gap-2">
          <span className="text-base font-semibold text-ink">
            {formatPrice(product.price)}
          </span>
          {product.compareAt ? (
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(product.compareAt)}
            </span>
          ) : null}
          {discount ? (
            <span className="ml-auto rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand">
              −{discount}%
            </span>
          ) : null}
        </div>
      </div>
    </article>
  )
}
