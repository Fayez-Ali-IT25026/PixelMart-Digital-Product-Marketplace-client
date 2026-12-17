import { API_URL, type PublicApiSeller } from "@/lib/api/client"

/**
 * GET /public/sellers/:id - safe seller profile.
 * Returns null when the seller doesn't exist or is not an active seller.
 */
export async function fetchPublicSeller(sellerId: string) {
  const response = await fetch(`${API_URL}/public/sellers/${sellerId}`, {
    cache: "no-store",
  })
  // A malformed id can never resolve to a seller - treat it as not found.
  if (response.status === 404 || response.status === 400) return null

  const body = (await response.json().catch(() => null)) as
    | { data?: PublicApiSeller; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load this seller")
  }

  return body.data
}
