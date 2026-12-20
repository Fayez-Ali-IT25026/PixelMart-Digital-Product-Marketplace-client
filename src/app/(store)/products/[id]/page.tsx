import { cache } from "react"

import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { ChevronRight } from "lucide-react"

import { ProductGallery } from "@/components/features/storefront/product-details/product-gallery"
import { ProductPurchaseActions } from "@/components/features/storefront/product-details/product-purchase-actions"
import { ProductReviews } from "@/components/features/storefront/product-details/product-reviews"
import { SellerCard } from "@/components/features/storefront/product-details/seller-card"
import { StarRating } from "@/components/shared/star-rating"
import { WishlistButton } from "@/components/shared/wishlist-button"
import { Badge } from "@/components/ui/badge"
import { fetchPublicProduct } from "@/lib/api/public-products"
import { formatDate, formatFileSize, formatPrice } from "@/lib/utils"

type ProductDetailsPageProps = {
  params: Promise<{ id: string }>
}

// Everything on this page depends on the product id, so it renders per request.
export const instant = false

const getProduct = cache(fetchPublicProduct)

export const metadata: Metadata = {
  title: "Product details - PIXELMART",
  description: "View product details, pricing and verified reviews on PIXELMART.",
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm text-ink">{value}</dd>
    </div>
  )
}

export default async function ProductDetailsPage({ params }: ProductDetailsPageProps) {
  const { id } = await params
  const product = await getProduct(id)
  if (!product) notFound()

  const discounted =
    product.discountPrice != null && product.discountPrice < product.price
  const displayPrice = discounted ? product.discountPrice! : product.price
  const discountPercent = discounted
    ? Math.round((1 - product.discountPrice! / product.price) * 100)
    : null
  // Older products have no short description - fall back to the full text.
  const shortDescription =
    product.shortDescription ??
    (product.description.length > 180
      ? `${product.description.slice(0, 177)}…`
      : product.description)

  return (
    <main id="main" className="flex-1">
      <div className="shell py-8 md:py-12">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
        >
          <Link href="/products" className="transition-colors hover:text-ink">
            Products
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="max-w-64 truncate text-ink">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <ProductGallery images={product.images} name={product.name} />

          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              <span>{product.category}</span>
              {product.fileType ? (
                <>
                  <span aria-hidden>/</span>
                  <span>{product.fileType}</span>
                </>
              ) : null}
            </div>

            <h1 className="mt-3 font-heading text-3xl font-semibold tracking-[-0.035em] text-ink sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <StarRating rating={product.ratingAverage} size="md" />
              {product.ratingCount > 0 ? (
                <>
                  <span className="font-medium text-ink">
                    {product.ratingAverage.toFixed(1)}
                  </span>
                  <span>({product.ratingCount} reviews)</span>
                </>
              ) : (
                <span>No reviews yet</span>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {shortDescription}
            </p>

            <div className="mt-6 flex flex-wrap items-baseline gap-3 rounded-2xl border border-border/70 bg-card p-4">
              <span className="text-3xl font-semibold text-ink">
                {formatPrice(displayPrice)}
              </span>
              {discounted ? (
                <>
                  <span className="text-lg text-muted-foreground line-through">
                    {formatPrice(product.price)}
                  </span>
                  <Badge className="rounded-full bg-brand-soft text-brand">
                    −{discountPercent}%
                  </Badge>
                </>
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span className="rounded-full border border-border px-3 py-1">
                {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
              </span>
              {product.fileType ? (
                <span className="rounded-full border border-border px-3 py-1">
                  {product.fileType} file
                </span>
              ) : null}
              {product.fileSizeBytes ? (
                <span className="rounded-full border border-border px-3 py-1">
                  {formatFileSize(product.fileSizeBytes)}
                </span>
              ) : null}
            </div>

            <ProductPurchaseActions
              productId={product.id}
              sellerId={product.sellerId}
              stock={product.stock}
            />

            <div className="mt-3">
              <WishlistButton
                productId={product.id}
                variant="button"
                className="w-full sm:w-auto"
              />
            </div>

            <SellerCard sellerId={product.sellerId} sellerName={product.sellerName} />

            {product.tags.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="rounded-full">
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <section aria-labelledby="about-product">
            <h2
              id="about-product"
              className="font-heading text-xl font-semibold tracking-tight text-ink"
            >
              About this product
            </h2>
            <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
              {product.description}
            </p>
          </section>

          <section aria-labelledby="product-details">
            <h2
              id="product-details"
              className="font-heading text-xl font-semibold tracking-tight text-ink"
            >
              Details
            </h2>
            <dl className="mt-3 divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70 bg-card">
              <DetailRow label="Category" value={product.category} />
              <DetailRow label="Brand" value={product.brand ?? "—"} />
              <DetailRow label="File type" value={product.fileType ?? "—"} />
              <DetailRow label="File size" value={formatFileSize(product.fileSizeBytes)} />
              <DetailRow label="Listed" value={formatDate(product.createdAt)} />
              <DetailRow label="Last updated" value={formatDate(product.updatedAt)} />
            </dl>
          </section>
        </div>

        <ProductReviews productId={product.id} />
      </div>
    </main>
  )
}
