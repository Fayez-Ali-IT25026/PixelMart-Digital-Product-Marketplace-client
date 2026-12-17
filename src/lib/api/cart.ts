import { authFetch, type ApiCart } from "@/lib/api/client"

type CartResponse = {
  data?: ApiCart
  message?: string
}

async function parseCart(response: Response) {
  const body = (await response.json().catch(() => null)) as CartResponse | null
  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't update your cart")
  }
  return body.data
}

export async function fetchCart() {
  return parseCart(await authFetch("/cart"))
}

export async function addCartItem(productId: string, quantity = 1) {
  return parseCart(
    await authFetch("/cart/items", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ productId, quantity }),
    })
  )
}

export async function updateCartItem(productId: string, quantity: number) {
  return parseCart(
    await authFetch(`/cart/items/${productId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ quantity }),
    })
  )
}

export async function removeCartItem(productId: string) {
  return parseCart(
    await authFetch(`/cart/items/${productId}`, { method: "DELETE" })
  )
}

export async function clearCart() {
  return parseCart(await authFetch("/cart", { method: "DELETE" }))
}
