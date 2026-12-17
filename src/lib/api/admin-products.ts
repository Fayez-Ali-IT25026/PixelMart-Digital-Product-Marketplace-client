import {
  authFetch,
  type AdminApiProduct,
  type ApiProductStatus,
  type PaginationMeta,
} from "@/lib/api/client"

export type AdminProductFilters = {
  page?: number
  limit?: number
  search?: string
  status?: ApiProductStatus | "all"
  category?: string
}

type ProductsResponse = {
  data?: AdminApiProduct[]
  meta?: PaginationMeta
  message?: string
}

type ProductResponse = {
  data?: AdminApiProduct
  message?: string
}

/** GET /admin/products - every product, all moderation statuses. */
export async function fetchAdminProducts(filters: AdminProductFilters = {}) {
  const params = new URLSearchParams()
  if (filters.search?.trim()) params.set("search", filters.search.trim())
  if (filters.status && filters.status !== "all") params.set("status", filters.status)
  if (filters.category) params.set("category", filters.category)
  params.set("page", String(filters.page ?? 1))
  params.set("limit", String(filters.limit ?? 10))

  const response = await authFetch(`/admin/products?${params.toString()}`)
  const body = (await response.json().catch(() => null)) as ProductsResponse | null

  if (!response.ok || !body?.data || !body.meta) {
    throw new Error(body?.message ?? "Couldn't load products")
  }

  return { products: body.data, meta: body.meta }
}

/** GET /admin/products/:id */
export async function fetchAdminProduct(productId: string) {
  const response = await authFetch(`/admin/products/${productId}`)
  const body = (await response.json().catch(() => null)) as ProductResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load the product")
  }

  return body.data
}

async function mutateProduct(productId: string, action: string, init?: RequestInit) {
  const response = await authFetch(`/admin/products/${productId}/${action}`, {
    method: "PATCH",
    ...init,
  })
  const body = (await response.json().catch(() => null)) as ProductResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "The request failed")
  }

  return body.data
}

export function approveProduct(productId: string) {
  return mutateProduct(productId, "approve")
}

export function rejectProduct(productId: string, reason: string) {
  return mutateProduct(productId, "reject", {
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ reason }),
  })
}

export function archiveProduct(productId: string) {
  return mutateProduct(productId, "archive")
}

/** DELETE /admin/products/:id - permanent. */
export async function deleteProduct(productId: string) {
  const response = await authFetch(`/admin/products/${productId}`, {
    method: "DELETE",
  })
  const body = (await response.json().catch(() => null)) as
    | { data?: { id: string }; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't delete the product")
  }

  return body.data
}
