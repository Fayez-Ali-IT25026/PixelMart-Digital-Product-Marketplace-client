import Link from "next/link"

import { ArrowRight, ArrowUpRight } from "lucide-react"

import { SectionHeading } from "@/components/shared/section-heading"
import { artTones, glyphIcons } from "@/components/features/storefront/product-art"
import { categories, type Category } from "@/lib/data/categories"
import { cn } from "@/lib/utils"

function CategoryCard({ category }: { category: Category }) {
  const Icon = glyphIcons[category.glyph]
  const palette = artTones[category.tone]

  return (
    <Link
      href="#products"
      className={cn(
        "group relative flex h-40 flex-col justify-between overflow-hidden rounded-3xl border border-border/60 p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/5 sm:p-5 lg:h-56",
        category.span
      )}
      style={{ background: palette.background }}
    >
      <div className="relative flex items-start justify-between">
        <span className="flex size-10 items-center justify-center rounded-2xl bg-white/60 backdrop-blur-sm sm:size-11">
          <Icon className="size-5 text-ink" strokeWidth={1.5} />
        </span>
        <span className="flex size-8 items-center justify-center rounded-full border border-ink/10 text-ink/50 transition-all duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
          <ArrowUpRight className="size-4" />
        </span>
      </div>

      <div className="relative">
        <p className="text-[10px] font-medium tracking-[0.18em] text-ink/45 uppercase">
          {category.count} products
        </p>
        <h3 className="mt-1 font-heading text-lg font-medium tracking-tight text-ink sm:text-xl lg:text-2xl">
          {category.name}
        </h3>
      </div>

      <Icon
        aria-hidden
        className="absolute -right-5 -bottom-5 size-28 text-ink/[0.07] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 sm:size-32"
        strokeWidth={1}
      />
    </Link>
  )
}

export function CategoriesSection() {
  return (
    <section id="categories" className="shell scroll-mt-24 py-16 md:py-24">
      <SectionHeading
        eyebrow="Browse the catalog"
        title={
          <>
            Shop by{" "}
            <span className="font-display font-normal italic">category</span>
          </>
        }
        description="Six departments, one standard: if it isn't worth keeping, it isn't on the shelf."
        action={
          <Link
            href="#products"
            className="group inline-flex items-center gap-2 text-sm font-medium text-ink"
          >
            All categories
            <span className="flex size-8 items-center justify-center rounded-full border border-border bg-card transition-all group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        }
      />

      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12">
        {categories.map((category) => (
          <CategoryCard key={category.slug} category={category} />
        ))}
      </div>
    </section>
  )
}
