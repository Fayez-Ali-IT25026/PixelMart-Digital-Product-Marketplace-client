"use client"

import { useEffect, useState } from "react"

import { PackageSearch, RotateCcw, ShieldAlert } from "lucide-react"

import { AiRecommendationsPanel } from "@/components/features/storefront/ai-recommendations/ai-recommendations-panel"
import {
  ExploreFilters,
  defaultExploreFilters,
  type ExploreFilterState,
} from "@/components/features/storefront/explore/explore-filters"
import { ExplorePagination } from "@/components/features/storefront/explore/explore-pagination"
import { ExploreProductCard } from "@/components/features/storefront/explore/explore-product-card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { fetchPublicProducts } from "@/lib/api/public-products"
import type { PaginationMeta, PublicApiProduct } from "@/lib/api/client"

const DEFAULT_LIMIT = 12

const emptyMeta: PaginationMeta = {
  page: 1,
  limit: DEFAULT_LIMIT,
  total: 0,
  totalPages: 1,
}

type ExploreProductsViewProps = {
  initialFilters?: ExploreFilterState
  initialPage?: number
  initialLimit?: number
}

export function ExploreProductsView({
  initialFilters,
  initialPage = 1,
  initialLimit = DEFAULT_LIMIT,
}: ExploreProductsViewProps) {
  const [filters, setFilters] = useState<ExploreFilterState>(() => ({
    ...defaultExploreFilters,
    ...initialFilters,
  }))
  const [page, setPage] = useState(initialPage)
  const [limit, setLimit] = useState(initialLimit)
  const [products, setProducts] = useState<PublicApiProduct[]>([])
  const [meta, setMeta] = useState<PaginationMeta>(emptyMeta)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  // One request per pause in typing, not per keystroke.
  const debouncedFilters = useDebouncedValue(filters, 300)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const result = await fetchPublicProducts({
          ...debouncedFilters,
          page,
          limit,
        })
        if (cancelled) return

        // A filter change can leave us past the last page.
        if (page > result.meta.totalPages) {
          setPage(result.meta.totalPages)
          return
        }

        setProducts(result.products)
        setMeta(result.meta)
      } catch (err) {
        if (cancelled) return
        setError(
          err instanceof Error
            ? err.message
            : "Couldn't load products. Please try again."
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [debouncedFilters, page, limit, refreshKey])

  // Mirror the filters into the URL so refresh, copy and share reproduce the
  // same listing. history.replaceState avoids a Next navigation per change.
  useEffect(() => {
    const params = new URLSearchParams()
    if (filters.search.trim()) params.set("search", filters.search.trim())
    if (filters.category) params.set("category", filters.category)
    if (filters.minPrice.trim()) params.set("minPrice", filters.minPrice.trim())
    if (filters.maxPrice.trim()) params.set("maxPrice", filters.maxPrice.trim())
    if (filters.rating) params.set("rating", filters.rating)
    if (filters.fileType) params.set("fileType", filters.fileType)
    if (filters.sort !== defaultExploreFilters.sort) params.set("sort", filters.sort)
    if (page > 1) params.set("page", String(page))
    if (limit !== DEFAULT_LIMIT) params.set("limit", String(limit))

    const query = params.toString()
    window.history.replaceState(
      null,
      "",
      query ? `${window.location.pathname}?${query}` : window.location.pathname
    )
  }, [filters, page, limit])

  function updateFilters(patch: Partial<ExploreFilterState>) {
    setFilters((current) => ({ ...current, ...patch }))
    setPage(1)
  }

  function resetFilters() {
    setFilters(defaultExploreFilters)
    setPage(1)
  }

  const hasActiveFilters =
    JSON.stringify(filters) !== JSON.stringify(defaultExploreFilters)

  return (
    <div className="shell py-10 md:py-14">
      <header className="max-w-2xl">
        <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
          <span className="h-px w-6 bg-brand" />
          The marketplace
        </p>
        <h1 className="mt-4 font-heading text-3xl font-semibold tracking-[-0.035em] text-ink sm:text-4xl md:text-[2.75rem]">
          Explore{" "}
          <span className="font-display font-normal italic">products</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Every approved listing from our sellers - search, filter and find your
          next favorite.
        </p>
      </header>

      <div className="mt-8 flex flex-col gap-6">
        <AiRecommendationsPanel />

        <ExploreFilters
          filters={filters}
          onChange={updateFilters}
          onReset={resetFilters}
        />

        {loading ? (
          <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="flex flex-col gap-3">
                <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-9 w-full rounded-full" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-destructive/30 bg-destructive/5 px-6 py-12 text-center">
            <ShieldAlert className="size-6 text-destructive" />
            <div>
              <p className="text-sm font-medium text-destructive">{error}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                The marketplace API may be offline.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => setRefreshKey((key) => key + 1)}
            >
              <RotateCcw className="size-3.5" />
              Try again
            </Button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border px-6 py-16 text-center">
            <PackageSearch className="size-8 text-muted-foreground/60" />
            <div>
              <p className="text-sm font-medium text-ink">No products found</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {hasActiveFilters
                  ? "Try a different search or clear the filters."
                  : "Approved products will appear here."}
              </p>
            </div>
            {hasActiveFilters ? (
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={resetFilters}
              >
                <RotateCcw className="size-3.5" />
                Reset filters
              </Button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ExploreProductCard key={product.id} product={product} />
              ))}
            </div>

            <ExplorePagination
              page={page}
              totalPages={meta.totalPages}
              total={meta.total}
              limit={limit}
              onPageChange={setPage}
              onLimitChange={(next) => {
                setLimit(next)
                setPage(1)
              }}
            />
          </>
        )}
      </div>
    </div>
  )
}
