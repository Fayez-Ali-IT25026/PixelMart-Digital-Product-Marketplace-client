import {
  authFetch,
  type ApiAdminOrder,
  type ApiOrderStatus,
  type PaginationMeta,
} from "@/lib/api/client"

export type AdminOrderFilters = {
  search?: string
  status?: ApiOrderStatus | "all"
  page?: number
  limit?: number
}

/** GET /admin/orders - read-only list of every order. */
export async function fetchAdminOrders(filters: AdminOrderFilters = {}) {
  const params = new URLSearchParams()
  if (filters.search?.trim()) params.set("search", filters.search.trim())
  if (filters.status && filters.status !== "all") params.set("status", filters.status)
  params.set("page", String(filters.page ?? 1))
  params.set("limit", String(filters.limit ?? 10))

  const response = await authFetch(`/admin/orders?${params.toString()}`)
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiAdminOrder[]; meta?: PaginationMeta; message?: string }
    | null

  if (!response.ok || !body?.data || !body.meta) {
    throw new Error(body?.message ?? "Couldn't load orders")
  }

  return { orders: body.data, meta: body.meta }
}

/** GET /admin/orders/:orderId */
export async function fetchAdminOrder(orderId: string) {
  const response = await authFetch(`/admin/orders/${orderId}`)
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiAdminOrder; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load this order")
  }

  return body.data
}
