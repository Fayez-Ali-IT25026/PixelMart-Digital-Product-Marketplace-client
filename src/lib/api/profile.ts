import { authFetch, type ApiProfile } from "@/lib/api/client"

type ProfileResponse = {
  data?: ApiProfile
  message?: string
}

export type UpdateProfileInput = {
  name?: string
  image?: string
  phone?: string
  bio?: string
  contactInfo?: string
  location?: string
  gender?: string
  /** Date-only string (YYYY-MM-DD); an empty string clears it. */
  dateOfBirth?: string
}

/** GET /profile - the signed-in user's own record. */
export async function fetchProfile() {
  const response = await authFetch("/profile")
  const body = (await response.json().catch(() => null)) as ProfileResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load your profile")
  }
  return body.data
}

/** PATCH /profile - allowlisted fields only (enforced again on the backend). */
export async function saveProfile(input: UpdateProfileInput) {
  const response = await authFetch("/profile", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  })
  const body = (await response.json().catch(() => null)) as ProfileResponse | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't save your profile")
  }
  return body.data
}
