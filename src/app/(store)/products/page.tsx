import type { Metadata } from "next"

import { ExploreProductsView } from "@/components/features/storefront/explore/explore-products-view"

export const metadata: Metadata = {
  title: "Explore products - PIXELMART",
  description:
    "Browse approved digital products from PIXELMART sellers. Search, filter by category, price, rating and file type.",
}

export default function ProductsPage() {
  return (
    <main id="main" className="flex-1">
      <ExploreProductsView />
    </main>
  )
}
