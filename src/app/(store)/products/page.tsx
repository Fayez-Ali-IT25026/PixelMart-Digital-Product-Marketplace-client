import type { Metadata } from "next"

import { ExploreProductsView } from "@/components/features/storefront/explore/explore-products-view"

export const metadata: Metadata = {
  title: "Explore products - PIXELMART",
  description:
    "Browse approved digital products from PIXELMART sellers. Search, filter by category, price, rating and file type.",
}

// The listing is filtered per URL (?category=...), so it renders per request.
export const instant = false

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[]; search?: string | string[] }>
}) {
  const { category, search } = await searchParams
  const initialCategory = typeof category === "string" ? category : ""
  const initialSearch = typeof search === "string" ? search : ""

  return (
    <main id="main" className="flex-1">
      <ExploreProductsView
        initialCategory={initialCategory}
        initialSearch={initialSearch}
      />
    </main>
  )
}
