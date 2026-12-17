import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"

import type { auth } from "@/lib/auth/auth"

// No baseURL needed: the client runs on the same origin as the auth handler.
// `inferAdditionalFields` teaches the client about our custom `role` field.
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>()],
})
