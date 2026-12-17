import {
  authFetch,
  type ApiCheckoutQuote,
  type ApiCheckoutStatus,
} from "@/lib/api/client"

type QuoteResponse = {
  data?: ApiCheckoutQuote
  message?: string
}

export async function fetchCheckoutQuote(options: {
  productId?: string
  quantity?: number
} = {}) {
  const params = new URLSearchParams()
  if (options.productId) params.set("productId", options.productId)
  if (options.quantity && options.quantity > 1) {
    params.set("quantity", String(options.quantity))
  }
  const query = params.toString()

  const response = await authFetch(`/checkout/quote${query ? `?${query}` : ""}`)
  const body = (await response.json().catch(() => null)) as QuoteResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't prepare checkout")
  }
  return body.data
}

export type CheckoutItemInput = {
  productId: string
  quantity: number
}

/**
 * Creates a pending order and a Stripe Checkout Session on the backend.
 * Only product ids and quantities are sent - never prices or totals.
 */
export async function createOrderCheckoutSession(items: CheckoutItemInput[]) {
  const response = await authFetch("/orders/checkout", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ items }),
  })
  const body = (await response.json().catch(() => null)) as
    | { data?: { orderId: string; checkoutUrl: string }; message?: string }
    | null

  if (!response.ok || !body?.data?.checkoutUrl) {
    throw new Error(body?.message ?? "Couldn't start checkout")
  }
  return body.data
}

/**
 * GET /orders/checkout-status - the buyer's own order status.
 * Returns null for a missing/non-owned order (the API sends 404).
 * The Stripe redirect is never treated as proof of payment.
 */
export async function fetchCheckoutStatus(sessionId: string) {
  const response = await authFetch(
    `/orders/checkout-status?session_id=${encodeURIComponent(sessionId)}`
  )
  if (response.status === 404) return null

  const body = (await response.json().catch(() => null)) as
    | { data?: ApiCheckoutStatus; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't check the payment status")
  }
  return body.data
}

/** Validates a direct purchase and returns the checkout path. */
export async function buyNow(productId: string, quantity = 1) {
  const response = await authFetch("/checkout/buy-now", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ productId, quantity }),
  })
  const body = (await response.json().catch(() => null)) as
    | { data?: { checkoutPath: string }; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't start checkout")
  }
  return body.data
}
