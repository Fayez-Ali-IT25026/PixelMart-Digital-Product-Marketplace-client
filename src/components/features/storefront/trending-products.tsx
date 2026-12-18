import Link from "next/link"

import { ArrowRight, TrendingUp } from "lucide-react"

import { ExploreProductCard } from "@/components/features/storefront/explore/explore-product-card"
import { SectionHeading } from "@/components/shared/section-heading"
import type { PublicApiProduct } from "@/lib/api/client"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

/** Ranked by actual units sold in paid orders - never random. */
export function TrendingProducts({ products }: { products: PublicApiProduct[] }) {
  return (
    <section id="trending" className="shell scroll-mt-24 py-16 md:py-24">
      <SectionHeading
        eyebrow="Most loved"
        title={
          <>
            Trending <span className="font-display font-normal italic">now</span>
          </>
        }
        description="The products buyers are actually purchasing the most, ranked by units sold."
        action={
          <Link
            href="/products"
            className={cn(
              buttonVariants({ variant: "ghost", className: "group gap-2 rounded-full text-ink" })
            )}
          >
            Explore products
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        }
      />

      {products.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-2 rounded-3xl border border-dashed border-border px-6 py-14 text-center">
          <TrendingUp className="size-7 text-muted-foreground/60" />
          <p className="text-sm font-medium text-ink">Nothing trending yet</p>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            Products appear here once buyers start purchasing them.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ExploreProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  )
}
