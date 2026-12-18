import {
  authFetch,
  type ApiBuyerOrder,
  type PaginationMeta,
} from "@/lib/api/client"

/** GET /orders - the signed-in buyer's own purchases, newest first. */
export async function fetchMyOrders(page = 1, limit = 10) {
  const response = await authFetch(`/orders?page=${page}&limit=${limit}`)
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiBuyerOrder[]; meta?: PaginationMeta; message?: string }
    | null

  if (!response.ok || !body?.data || !body.meta) {
    throw new Error(body?.message ?? "Couldn't load your purchases")
  }

  return { orders: body.data, meta: body.meta }
}

/** GET /orders/:id - ownership is enforced by the backend (404 otherwise). */
export async function fetchMyOrder(orderId: string) {
  const response = await authFetch(`/orders/${orderId}`)
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiBuyerOrder; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load this order")
  }

  return body.data
}
