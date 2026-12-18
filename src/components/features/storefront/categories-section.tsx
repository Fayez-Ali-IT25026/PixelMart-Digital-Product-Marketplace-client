import Link from "next/link"

import {
  ArrowRight,
  ArrowUpRight,
  Backpack,
  Camera,
  Footprints,
  Gamepad2,
  Headphones,
  Tag,
  Watch,
  type LucideIcon,
} from "lucide-react"

import { SectionHeading } from "@/components/shared/section-heading"
import type { ApiCategory } from "@/lib/api/client"
import { cn } from "@/lib/utils"

// Presentation only - unknown categories fall back to a generic icon.
const categoryIcons: Record<string, LucideIcon> = {
  audio: Headphones,
  wearables: Watch,
  gaming: Gamepad2,
  footwear: Footprints,
  cameras: Camera,
  accessories: Backpack,
}

const cardTones = [
  "bg-amber-50",
  "bg-emerald-50",
  "bg-violet-50",
  "bg-rose-50",
  "bg-sky-50",
  "bg-orange-50",
]

const bentoSpans = [
  "lg:col-span-5",
  "lg:col-span-4",
  "lg:col-span-3",
  "lg:col-span-3",
  "lg:col-span-4",
  "lg:col-span-5",
]

export function CategoriesSection({ categories }: { categories: ApiCategory[] }) {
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
        description="Active departments in the marketplace, with their approved product counts."
        action={
          <Link
            href="/categories"
            className="group inline-flex items-center gap-2 text-sm font-medium text-ink"
          >
            All categories
            <span className="flex size-8 items-center justify-center rounded-full border border-border bg-card transition-all group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        }
      />

      {categories.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-2 rounded-3xl border border-dashed border-border px-6 py-14 text-center">
          <Tag className="size-7 text-muted-foreground/60" />
          <p className="text-sm font-medium text-ink">No active categories yet</p>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            Categories appear as soon as approved products exist.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12">
          {categories.map((category, index) => {
            const Icon = categoryIcons[category.slug] ?? Tag

            return (
              <Link
                key={category.slug}
                href={`/products?category=${encodeURIComponent(category.name)}`}
                className={cn(
                  "group relative flex h-40 flex-col justify-between overflow-hidden rounded-3xl border border-border/60 p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/5 sm:p-5 lg:h-56",
                  cardTones[index % cardTones.length],
                  bentoSpans[index % bentoSpans.length]
                )}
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
                    {category.productCount} approved product
                    {category.productCount === 1 ? "" : "s"}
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
          })}
        </div>
      )}
    </section>
  )
}
