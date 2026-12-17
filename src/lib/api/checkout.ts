import { authFetch, type ApiCheckoutQuote } from "@/lib/api/client"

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
