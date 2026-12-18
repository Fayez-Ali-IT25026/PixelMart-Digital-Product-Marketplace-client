import { notFound } from "next/navigation"

import { ExploreProductCard } from "@/components/features/storefront/explore/explore-product-card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { fetchPublicProducts } from "@/lib/api/public-products"
import { fetchPublicSeller } from "@/lib/api/public-sellers"
import { formatDate, getInitials } from "@/lib/utils"

type SellerProfilePageProps = {
  params: Promise<{ sellerId: string }>
}

// Everything on this page depends on the seller id, so it renders per request.
export const instant = false

export default async function SellerProfilePage({ params }: SellerProfilePageProps) {
  const { sellerId } = await params
  const seller = await fetchPublicSeller(sellerId)
  if (!seller) notFound()

  const { products, meta } = await fetchPublicProducts({ sellerId, limit: 24 })

  return (
    <main id="main" className="flex-1">
      <div className="shell py-10 md:py-14">
        <section className="flex flex-col gap-4 rounded-3xl border border-border/70 bg-card p-6 sm:flex-row sm:items-center">
          <Avatar className="size-16">
            {seller.image ? <AvatarImage src={seller.image} alt="" /> : null}
            <AvatarFallback className="bg-ink text-lg font-semibold text-paper">
              {getInitials(seller.name)}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Seller profile
            </p>
            <h1 className="mt-1 truncate font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
              {seller.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Member since {formatDate(seller.memberSince)} · {meta.total} approved
              product{meta.total === 1 ? "" : "s"}
            </p>

            {seller.bio ? (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {seller.bio}
              </p>
            ) : null}

            {seller.contactInfo ? (
              <p className="mt-1.5 text-xs text-muted-foreground">
                Contact: <span className="text-ink">{seller.contactInfo}</span>
              </p>
            ) : null}
          </div>
        </section>

        <h2 className="mt-10 font-heading text-xl font-semibold tracking-tight text-ink">
          Products by {seller.name}
        </h2>

        {products.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-dashed border-border px-6 py-14 text-center text-sm text-muted-foreground">
            This seller has no approved products yet.
          </div>
        ) : (
          <div className="mt-5 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ExploreProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
