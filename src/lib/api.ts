/**
 * Base URL of the Express API (`api/`).
 * Override with NEXT_PUBLIC_API_URL in production.
 */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1"

/**
 * Asks Better Auth for a short-lived JWT for the current session.
 * The Express API verifies it against Better Auth's JWKS.
 */
export async function getAuthToken() {
  const response = await fetch("/api/auth/token", { credentials: "same-origin" })
  if (!response.ok) return null

  const data = (await response.json()) as { token?: string }
  return data.token ?? null
}
