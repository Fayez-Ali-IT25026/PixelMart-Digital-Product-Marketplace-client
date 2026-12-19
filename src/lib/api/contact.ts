import { API_URL } from "@/lib/api/client"

export type ContactMessageInput = {
  name: string
  email: string
  subject: string
  message: string
}

/** POST /public/contact - the message is stored by the backend. */
export async function submitContactMessage(input: ContactMessageInput) {
  const response = await fetch(`${API_URL}/public/contact`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  })
  const body = (await response.json().catch(() => null)) as
    | { message?: string; errors?: Array<{ message: string }> }
    | null

  if (!response.ok) {
    throw new Error(
      body?.errors?.[0]?.message ?? body?.message ?? "Couldn't send your message"
    )
  }
  return body
}
