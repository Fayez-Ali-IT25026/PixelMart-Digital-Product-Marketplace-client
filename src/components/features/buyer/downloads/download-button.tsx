"use client"

import { useState } from "react"

import { Download, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { requestDownload } from "@/lib/api/downloads"
import { cn } from "@/lib/utils"

type DownloadButtonProps = {
  productId: string
  onDownloaded?: () => void
  className?: string
}

/**
 * Requests an access-checked download link. The backend verifies the paid
 * purchase before returning a URL and only then records the access.
 */
export function DownloadButton({
  productId,
  onDownloaded,
  className,
}: DownloadButtonProps) {
  const [pending, setPending] = useState(false)

  function handleClick() {
    if (pending) return

    // Opened synchronously so the browser doesn't block it after the await.
    const target = window.open("", "_blank")
    setPending(true)

    void (async () => {
      try {
        const result = await requestDownload(productId)
        // Defense in depth: only ever open an http(s) delivery link.
        if (!/^https?:\/\//i.test(result.fileUrl)) {
          throw new Error("The download link is invalid.")
        }

        if (target) target.location.href = result.fileUrl
        else window.location.href = result.fileUrl
        onDownloaded?.()
      } catch (error) {
        target?.close()
        toast.add({
          title: "Download failed",
          description: error instanceof Error ? error.message : "Please try again.",
          type: "error",
        })
      } finally {
        setPending(false)
      }
    })()
  }

  return (
    <Button
      variant="outline"
      size="sm"
      className={cn("rounded-full", className)}
      onClick={handleClick}
      disabled={pending}
    >
      {pending ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <Download className="size-3.5" />
      )}
      Download
    </Button>
  )
}
