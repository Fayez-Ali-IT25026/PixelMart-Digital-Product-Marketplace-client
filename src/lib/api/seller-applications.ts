import { authFetch, type ApiSellerApplication } from "@/lib/api/client"

export type SubmitSellerApplicationInput = {
  businessName: string
  businessDescription: string
  phone: string
  address: string
  website?: string
}

type ApplicationResponse = {
  data?: ApiSellerApplication | null
  message?: string
}

/** GET /seller-applications/me - the signed-in user's latest application. */
export async function fetchMySellerApplication() {
  const response = await authFetch("/seller-applications/me")
  const body = (await response.json().catch(() => null)) as ApplicationResponse | null

  if (!response.ok) {
    throw new Error(body?.message ?? "Couldn't load your application")
  }

  return body?.data ?? null
}

/** POST /seller-applications - buyers only. */
export async function submitSellerApplication(input: SubmitSellerApplicationInput) {
  const response = await authFetch("/seller-applications", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  })
  const body = (await response.json().catch(() => null)) as ApplicationResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't submit your application")
  }

  return body.data
}
