import {
  API_URL,
  type PaginationMeta,
  type PublicApiProduct,
} from "@/lib/api/client"

export type PublicProductSort =
  | "newest"
  | "price-asc"
  | "price-desc"
  | "popular"

export type PublicProductFilters = {
  search?: string
  category?: string
  minPrice?: string
  maxPrice?: string
  rating?: string
  fileType?: string
  sellerId?: string
  sort?: PublicProductSort
  page?: number
  limit?: number
}

type PublicProductsResponse = {
  data?: PublicApiProduct[]
  meta?: PaginationMeta
  message?: string
}

/**
 * GET /public/products - approved products only.
 * Every filter is applied by the backend; nothing is filtered client-side.
 */
export async function fetchPublicProducts(filters: PublicProductFilters = {}) {
  const params = new URLSearchParams()

  if (filters.search?.trim()) params.set("search", filters.search.trim())
  if (filters.category) params.set("category", filters.category)
  if (filters.minPrice?.trim()) params.set("minPrice", filters.minPrice.trim())
  if (filters.maxPrice?.trim()) params.set("maxPrice", filters.maxPrice.trim())
  if (filters.rating) params.set("rating", filters.rating)
  if (filters.fileType) params.set("fileType", filters.fileType)
  if (filters.sellerId) params.set("sellerId", filters.sellerId)
  params.set("sort", filters.sort ?? "newest")
  params.set("page", String(filters.page ?? 1))
  params.set("limit", String(filters.limit ?? 12))

  const response = await fetch(`${API_URL}/public/products?${params.toString()}`, {
    cache: "no-store",
  })
  const body = (await response.json().catch(() => null)) as PublicProductsResponse | null

  if (!response.ok || !body?.data || !body.meta) {
    throw new Error(body?.message ?? "Couldn't load products")
  }

  return { products: body.data, meta: body.meta }
}

/**
 * GET /public/products/:id - approved products only.
 * Returns null for a missing or unpublished product so the caller can 404.
 */
export async function fetchPublicProduct(productId: string) {
  const response = await fetch(`${API_URL}/public/products/${productId}`, {
    cache: "no-store",
  })
  // A malformed id can never resolve to a product - treat it as not found.
  if (response.status === 404 || response.status === 400) return null

  const body = (await response.json().catch(() => null)) as
    | { data?: PublicApiProduct; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load this product")
  }

  return body.data
}
