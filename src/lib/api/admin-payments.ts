import {
  authFetch,
  type ApiAdminPayment,
  type ApiAdminPaymentDetails,
  type ApiOrderStatus,
  type PaginationMeta,
} from "@/lib/api/client"

export type AdminPaymentFilters = {
  search?: string
  status?: ApiOrderStatus | "all"
  page?: number
  limit?: number
}

/** GET /admin/payments - read-only transaction list. */
export async function fetchAdminPayments(filters: AdminPaymentFilters = {}) {
  const params = new URLSearchParams()
  if (filters.search?.trim()) params.set("search", filters.search.trim())
  if (filters.status && filters.status !== "all") params.set("status", filters.status)
  params.set("page", String(filters.page ?? 1))
  params.set("limit", String(filters.limit ?? 10))

  const response = await authFetch(`/admin/payments?${params.toString()}`)
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiAdminPayment[]; meta?: PaginationMeta; message?: string }
    | null

  if (!response.ok || !body?.data || !body.meta) {
    throw new Error(body?.message ?? "Couldn't load payments")
  }

  return { payments: body.data, meta: body.meta }
}

/** GET /admin/payments/:orderId - transaction and order details. */
export async function fetchAdminPayment(orderId: string) {
  const response = await authFetch(`/admin/payments/${orderId}`)
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiAdminPaymentDetails; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load this payment")
  }

  return body.data
}
