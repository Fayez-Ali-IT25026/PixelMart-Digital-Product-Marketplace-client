import {
  authFetch,
  type ApiSellerOverview,
  type ApiSellerSales,
} from "@/lib/api/client"

/** GET /seller/dashboard/overview - real aggregates for the signed-in seller. */
export async function fetchSellerOverview() {
  const response = await authFetch("/seller/dashboard/overview")
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiSellerOverview; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load your dashboard")
  }

  return body.data
}

/** GET /seller/dashboard/sales - paid order items for this seller. */
export async function fetchSellerSales(options: {
  search?: string
  /** Date-only strings from <input type="date">. */
  from?: string
  to?: string
  page?: number
  limit?: number
} = {}) {
  const params = new URLSearchParams()
  if (options.search?.trim()) params.set("search", options.search.trim())
  // Local day boundaries, converted to instants for the backend.
  if (options.from) {
    params.set("from", new Date(`${options.from}T00:00:00`).toISOString())
  }
  if (options.to) {
    params.set("to", new Date(`${options.to}T23:59:59.999`).toISOString())
  }
  params.set("page", String(options.page ?? 1))
  params.set("limit", String(options.limit ?? 10))

  const response = await authFetch(`/seller/dashboard/sales?${params.toString()}`)
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiSellerSales; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load your sales")
  }

  return body.data
}
