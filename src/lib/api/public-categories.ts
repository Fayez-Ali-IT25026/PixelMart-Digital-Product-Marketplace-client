import { API_URL, type ApiCategory } from "@/lib/api/client"

/** GET /public/categories - active categories with approved product counts. */
export async function fetchPublicCategories() {
  const response = await fetch(`${API_URL}/public/categories`, {
    cache: "no-store",
  })
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiCategory[]; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load categories")
  }

  return body.data
}
