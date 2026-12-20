import type { Metadata } from "next"

import type { ExploreFilterState } from "@/components/features/storefront/explore/explore-filters"
import { ExploreProductsView } from "@/components/features/storefront/explore/explore-products-view"
import type { PublicProductSort } from "@/lib/api/public-products"

export const metadata: Metadata = {
  title: "Explore products - PIXELMART",
  description:
    "Browse approved digital products from PIXELMART sellers. Search, filter by category, price, rating and file type.",
}

// The listing is filtered per URL, so it renders per request.
export const instant = false

const SORTS: PublicProductSort[] = ["newest", "price-asc", "price-desc", "popular"]
const LIMITS = [12, 24, 48]

function first(value?: string | string[]) {
  return typeof value === "string" ? value : ""
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams

  const rawSort = first(params.sort)
  const rawPage = Number(first(params.page))
  const rawLimit = Number(first(params.limit))

  // Every filter is read from the URL, so a shared link works identically.
  const initialFilters: ExploreFilterState = {
    search: first(params.search),
    category: first(params.category),
    minPrice: first(params.minPrice),
    maxPrice: first(params.maxPrice),
    rating: first(params.rating),
    fileType: first(params.fileType),
    sort: SORTS.includes(rawSort as PublicProductSort)
      ? (rawSort as PublicProductSort)
      : "newest",
  }
  const initialPage = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1
  const initialLimit = LIMITS.includes(rawLimit) ? rawLimit : 12

  return (
    <main id="main" className="flex-1">
      <ExploreProductsView
        // Remount when the URL changes (e.g. a new navbar search).
        key={JSON.stringify({ initialFilters, initialPage, initialLimit })}
        initialFilters={initialFilters}
        initialPage={initialPage}
        initialLimit={initialLimit}
      />
    </main>
  )
}
