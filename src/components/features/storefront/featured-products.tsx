"use client"

import { useState } from "react"

import Link from "next/link"

import { ArrowRight, Package } from "lucide-react"

import { ExploreProductCard } from "@/components/features/storefront/explore/explore-product-card"
import { MotionReveal } from "@/components/shared/motion-reveal"
import { SectionHeading } from "@/components/shared/section-heading"
import type { PublicApiProduct } from "@/lib/api/client"
import { cn } from "@/lib/utils"

/** Latest approved products from the database. */
export function FeaturedProducts({ products }: { products: PublicApiProduct[] }) {
  const [active, setActive] = useState("All")
  const filters = ["All", ...new Set(products.map((product) => product.category))]
  const visible =
    active === "All"
      ? products
      : products.filter((product) => product.category === active)

  return (
    <section id="products" className="shell scroll-mt-24 py-16 md:py-24">
      <SectionHeading
        eyebrow="Fresh on the shelf"
        title={
          <>
            Featured{" "}
            <span className="font-display font-normal italic">picks</span>
          </>
        }
        description="The newest approved listings from our creators."
        action={
          <Link
            href="/products"
            className="group inline-flex items-center gap-2 text-sm font-medium text-ink"
          >
            View all products
            <span className="flex size-8 items-center justify-center rounded-full border border-border bg-card transition-all group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        }
      />

      {products.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-2 rounded-3xl border border-dashed border-border px-6 py-14 text-center">
          <Package className="size-7 text-muted-foreground/60" />
          <p className="text-sm font-medium text-ink">No approved products yet</p>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            New listings appear here after an admin approves them.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter products">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={active === filter}
                onClick={() => setActive(filter)}
                className={cn(
                  "h-9 rounded-full border border-border bg-card/60 px-4 text-[13px] font-medium text-muted-foreground transition-all hover:border-ink/30 hover:text-ink",
                  active === filter && "border-ink bg-ink text-paper hover:text-paper"
                )}
              >
                {filter}
              </button>
            ))}
          </div>

          <MotionReveal
            key={active}
            className="mt-8 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visible.map((product) => (
              <ExploreProductCard key={product.id} product={product} />
            ))}
          </MotionReveal>
        </>
      )}
    </section>
  )
}
