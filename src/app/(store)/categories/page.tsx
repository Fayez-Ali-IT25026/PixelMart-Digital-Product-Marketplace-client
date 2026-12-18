import type { Metadata } from "next"

import { CategoriesView } from "@/components/features/storefront/categories/categories-view"

export const metadata: Metadata = {
  title: "Categories - PIXELMART",
  description:
    "Browse every active PIXELMART category with its approved digital products.",
}

export default function CategoriesPage() {
  return (
    <main id="main" className="flex-1">
      <CategoriesView />
    </main>
  )
}
