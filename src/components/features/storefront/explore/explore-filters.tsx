"use client"

import { RotateCcw, Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import type { PublicProductSort } from "@/lib/api/public-products"
import { PRODUCT_FILE_TYPES } from "@/lib/constants/product"
import { categories } from "@/lib/data/categories"

export type ExploreFilterState = {
  search: string
  category: string
  minPrice: string
  maxPrice: string
  rating: string
  fileType: string
  sort: PublicProductSort
}

export const defaultExploreFilters: ExploreFilterState = {
  search: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  rating: "",
  fileType: "",
  sort: "newest",
}

type ExploreFiltersProps = {
  filters: ExploreFilterState
  onChange: (patch: Partial<ExploreFilterState>) => void
  onReset: () => void
}

export function ExploreFilters({ filters, onChange, onReset }: ExploreFiltersProps) {
  const active = JSON.stringify(filters) !== JSON.stringify(defaultExploreFilters)

  return (
    <section
      aria-label="Filter products"
      className="rounded-3xl border border-border/70 bg-card p-4 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filters.search}
            onChange={(event) => onChange({ search: event.target.value })}
            placeholder="Search products…"
            aria-label="Search products"
            className="h-11 rounded-full pr-10 pl-10"
          />
          {filters.search ? (
            <button
              type="button"
              onClick={() => onChange({ search: "" })}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-ink"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        <NativeSelect
          value={filters.sort}
          onChange={(event) =>
            onChange({ sort: event.target.value as PublicProductSort })
          }
          aria-label="Sort products"
          className="w-full sm:w-56 [&>select]:h-11 [&>select]:rounded-full [&>select]:pl-4"
        >
          <NativeSelectOption value="newest">Recently added</NativeSelectOption>
          <NativeSelectOption value="price-asc">Price: Low to High</NativeSelectOption>
          <NativeSelectOption value="price-desc">Price: High to Low</NativeSelectOption>
          {/* No sales/order data exists yet, so popularity cannot be computed. */}
          <NativeSelectOption value="popular" disabled>
            Best selling (coming soon)
          </NativeSelectOption>
        </NativeSelect>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <NativeSelect
          value={filters.category}
          onChange={(event) => onChange({ category: event.target.value })}
          aria-label="Filter by category"
          className="w-full [&>select]:h-10 [&>select]:rounded-xl"
        >
          <NativeSelectOption value="">All categories</NativeSelectOption>
          {/* Includes a category preselected from the URL even if it isn't in
              the local presentation list. */}
          {[
            ...new Set([
              ...categories.map((category) => category.name),
              ...(filters.category ? [filters.category] : []),
            ]),
          ].map((name) => (
            <NativeSelectOption key={name} value={name}>
              {name}
            </NativeSelectOption>
          ))}
        </NativeSelect>

        <NativeSelect
          value={filters.rating}
          onChange={(event) => onChange({ rating: event.target.value })}
          aria-label="Filter by rating"
          className="w-full [&>select]:h-10 [&>select]:rounded-xl"
        >
          <NativeSelectOption value="">Any rating</NativeSelectOption>
          <NativeSelectOption value="4">4 stars &amp; up</NativeSelectOption>
          <NativeSelectOption value="3">3 stars &amp; up</NativeSelectOption>
          <NativeSelectOption value="2">2 stars &amp; up</NativeSelectOption>
          <NativeSelectOption value="1">1 star &amp; up</NativeSelectOption>
        </NativeSelect>

        <NativeSelect
          value={filters.fileType}
          onChange={(event) => onChange({ fileType: event.target.value })}
          aria-label="Filter by file type"
          className="w-full [&>select]:h-10 [&>select]:rounded-xl"
        >
          <NativeSelectOption value="">Any file type</NativeSelectOption>
          {PRODUCT_FILE_TYPES.map((type) => (
            <NativeSelectOption key={type} value={type}>
              {type}
            </NativeSelectOption>
          ))}
        </NativeSelect>

        <Input
          type="number"
          min="0"
          inputMode="decimal"
          value={filters.minPrice}
          onChange={(event) => onChange({ minPrice: event.target.value })}
          placeholder="Min price (Tk)"
          aria-label="Minimum price"
          className="h-10 rounded-xl"
        />

        <Input
          type="number"
          min="0"
          inputMode="decimal"
          value={filters.maxPrice}
          onChange={(event) => onChange({ maxPrice: event.target.value })}
          placeholder="Max price (Tk)"
          aria-label="Maximum price"
          className="h-10 rounded-xl"
        />
      </div>

      {active ? (
        <div className="mt-3 flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="rounded-full text-muted-foreground"
          >
            <RotateCcw className="size-3.5" />
            Reset filters
          </Button>
        </div>
      ) : null}
    </section>
  )
}
