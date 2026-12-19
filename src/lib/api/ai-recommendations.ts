import { API_URL, type PublicApiProduct } from "@/lib/api/client"

export type ApiAiRecommendations = {
  query: string
  summary: string
  recommendations: PublicApiProduct[]
}

/** POST /chat/recommend - the Gemini call happens on the Express backend. */
export async function fetchAiRecommendations(query: string) {
  const response = await fetch(`${API_URL}/chat/recommend`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query }),
  })
  const body = (await response.json().catch(() => null)) as
    | {
        data?: ApiAiRecommendations
        message?: string
        errors?: Array<{ message: string }>
      }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(
      body?.errors?.[0]?.message ??
        body?.message ??
        "AI recommendations are unavailable right now"
    )
  }

  return body.data
}
