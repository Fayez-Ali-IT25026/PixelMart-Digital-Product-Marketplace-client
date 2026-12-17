"use client"

import { useState } from "react"

import Link from "next/link"

import { ArrowRight } from "lucide-react"

import { ProductCard } from "@/components/features/storefront/product-card"
import { SectionHeading } from "@/components/shared/section-heading"
import type { Product } from "@/lib/data/products"
import { cn } from "@/lib/utils"

export function FeaturedProducts({ products }: { products: Product[] }) {
  const [active, setActive] = useState("All")
  const filters = ["All", ...new Set(products.map((product) => product.category))]
  const visible =
    active === "All" ? products : products.filter((product) => product.category === active)

  return (
    <section id="products" className="shell scroll-mt-24 py-16 md:py-24">
      <SectionHeading
        eyebrow="The edit"
        title={
          <>
            Featured{" "}
            <span className="font-display font-normal italic">picks</span>
          </>
        }
        description="Hand-tested, editor-approved. These are the pieces our team actually keeps on their desks."
        action={
          <Link
            href="#products"
            className="group inline-flex items-center gap-2 text-sm font-medium text-ink"
          >
            View all products
            <span className="flex size-8 items-center justify-center rounded-full border border-border bg-card transition-all group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        }
      />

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

      <div
        key={active}
        className="mt-8 grid animate-fade-up gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 motion-reduce:animate-none"
      >
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
