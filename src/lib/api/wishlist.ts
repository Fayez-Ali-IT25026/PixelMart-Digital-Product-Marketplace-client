import { authFetch, type ApiWishlist } from "@/lib/api/client"

type WishlistResponse = {
  data?: ApiWishlist
  message?: string
}

type WishlistMutationResponse = {
  data?: { wishlisted: boolean; total: number }
  message?: string
}

export async function fetchWishlist() {
  const response = await authFetch("/wishlist")
  const body = (await response.json().catch(() => null)) as WishlistResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load your wishlist")
  }
  return body.data
}

export async function addWishlistItem(productId: string) {
  const response = await authFetch(`/wishlist/${productId}`, { method: "POST" })
  const body = (await response.json().catch(() => null)) as WishlistMutationResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't save to your wishlist")
  }
  return body.data
}

export async function removeWishlistItem(productId: string) {
  const response = await authFetch(`/wishlist/${productId}`, { method: "DELETE" })
  const body = (await response.json().catch(() => null)) as WishlistMutationResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't remove from your wishlist")
  }
  return body.data
}

export async function checkWishlistItem(productId: string) {
  const response = await authFetch(`/wishlist/check/${productId}`)
  const body = (await response.json().catch(() => null)) as
    | { data?: { wishlisted: boolean }; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't check your wishlist")
  }
  return body.data.wishlisted
}
