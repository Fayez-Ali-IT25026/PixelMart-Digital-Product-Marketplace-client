import {
  API_URL,
  type PaginationMeta,
  type PublicApiProduct,
} from "@/lib/api/client"

export type PublicProductSort = "newest" | "price-asc" | "price-desc"

export type PublicProductFilters = {
  search?: string
  category?: string
  minPrice?: string
  maxPrice?: string
  rating?: string
  fileType?: string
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
  params.set("sort", filters.sort ?? "newest")
  params.set("page", String(filters.page ?? 1))
  params.set("limit", String(filters.limit ?? 12))

  const response = await fetch(`${API_URL}/public/products?${params.toString()}`)
  const body = (await response.json().catch(() => null)) as PublicProductsResponse | null

  if (!response.ok || !body?.data || !body.meta) {
    throw new Error(body?.message ?? "Couldn't load products")
  }

  return { products: body.data, meta: body.meta }
}
