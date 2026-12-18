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
  searchParams: Promise<{ category?: string | string[] }>
}) {
  const { category } = await searchParams
  const initialCategory = typeof category === "string" ? category : ""

  return (
    <main id="main" className="flex-1">
      <ExploreProductsView initialCategory={initialCategory} />
    </main>
  )
}
