import { authFetch } from "@/lib/api/client"

export type DownloadLink = {
  productId: string
  name: string
  fileUrl: string
  fileType: string | null
  fileSizeBytes: number | null
}

/**
 * GET /downloads/:productId - verifies the paid purchase on the backend,
 * records the access and returns the delivery link.
 */
export async function requestDownload(productId: string) {
  const response = await authFetch(`/downloads/${productId}`)
  const body = (await response.json().catch(() => null)) as
    | { data?: DownloadLink; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't start the download")
  }

  return body.data
}
