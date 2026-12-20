"use client"

import { useEffect, useState } from "react"

import Link from "next/link"

import {
  ArrowUpRight,
  Backpack,
  Camera,
  Footprints,
  Gamepad2,
  Headphones,
  RefreshCw,
  ShieldAlert,
  Tag,
  Watch,
  type LucideIcon,
} from "lucide-react"

import { MotionReveal } from "@/components/shared/motion-reveal"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiCategory } from "@/lib/api/client"
import { fetchPublicCategories } from "@/lib/api/public-categories"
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

const iconTones = [
  "bg-amber-500/10 text-amber-700",
  "bg-emerald-500/10 text-emerald-700",
  "bg-sky-500/10 text-sky-700",
  "bg-rose-500/10 text-rose-700",
  "bg-violet-500/10 text-violet-700",
  "bg-orange-500/10 text-orange-700",
]

export function CategoriesView() {
  const [categories, setCategories] = useState<ApiCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await fetchPublicCategories()
        if (!cancelled) setCategories(data)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Couldn't load categories."
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  return (
    <div className="shell py-10 md:py-14">
      <header className="max-w-2xl">
        <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
          <span className="h-px w-6 bg-brand" />
          Browse the catalog
        </p>
        <h1 className="mt-4 font-heading text-3xl font-semibold tracking-[-0.035em] text-ink sm:text-4xl md:text-[2.75rem]">
          Shop by <span className="font-display font-normal italic">category</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Every active department in the marketplace, with the number of
          approved products in each.
        </p>
      </header>

      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <Skeleton key={index} className="h-40 w-full rounded-3xl sm:h-44" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-12 text-center">
          <ShieldAlert className="size-6 text-destructive" />
          <p className="text-sm font-medium text-destructive">{error}</p>
          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => setRefreshKey((key) => key + 1)}
          >
            <RefreshCw className="size-3.5" />
            Try again
          </Button>
        </div>
      ) : categories.length === 0 ? (
        <div className="mt-8 flex flex-col items-center gap-2 rounded-3xl border border-dashed border-border px-6 py-16 text-center">
          <Tag className="size-8 text-muted-foreground/60" />
          <p className="text-sm font-medium text-ink">No categories yet</p>
          <p className="text-xs text-muted-foreground">
            Categories appear as soon as approved products exist.
          </p>
        </div>
      ) : (
        <MotionReveal className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((category, index) => {
            const Icon = categoryIcons[category.slug] ?? Tag

            return (
              <Link
                key={category.slug}
                href={`/products?category=${encodeURIComponent(category.name)}`}
                className="group relative flex h-40 flex-col justify-between overflow-hidden rounded-3xl border border-border/60 bg-card p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/5 sm:h-44 sm:p-5"
              >
                <div className="relative flex items-start justify-between">
                  <span
                    className={cn(
                      "flex size-11 items-center justify-center rounded-2xl",
                      iconTones[index % iconTones.length]
                    )}
                  >
                    <Icon className="size-5" strokeWidth={1.5} />
                  </span>
                  <span className="flex size-8 items-center justify-center rounded-full border border-ink/10 text-ink/50 transition-all duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>

                <div className="relative">
                  <p className="text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
                    {category.productCount} approved product
                    {category.productCount === 1 ? "" : "s"}
                  </p>
                  <h2 className="mt-1 font-heading text-lg font-medium tracking-tight text-ink">
                    {category.name}
                  </h2>
                </div>

                <Icon
                  aria-hidden
                  className="absolute -right-5 -bottom-5 size-28 text-ink/[0.06] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"
                  strokeWidth={1}
                />
              </Link>
            )
          })}
        </MotionReveal>
      )}
    </div>
  )
}
