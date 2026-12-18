"use client"

import { useState, type ChangeEvent, type KeyboardEvent } from "react"

import { ImageIcon, Link2, Loader2, Upload, X } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { isValidImageUrl } from "@/lib/validation"
import { cn } from "@/lib/utils"

const MAX_IMAGES = 6

type ProductImagesFieldProps = {
  images: string[]
  onChange: (images: string[]) => void
  error?: string
}

/**
 * Manages the product image list: paste a URL or upload a file
 * (uploads reuse the existing /api/upload imgbb route).
 */
export function ProductImagesField({ images, onChange, error }: ProductImagesFieldProps) {
  const [url, setUrl] = useState("")
  const [uploading, setUploading] = useState(false)

  function addUrl() {
    const value = url.trim()
    if (!isValidImageUrl(value)) {
      toast.add({
        title: "Invalid image URL",
        description: "Use a full http(s) link to an image.",
        type: "error",
      })
      return
    }
    if (images.includes(value)) {
      toast.add({ title: "That image is already added", type: "info" })
      return
    }
    if (images.length >= MAX_IMAGES) {
      toast.add({ title: `You can add up to ${MAX_IMAGES} images`, type: "info" })
      return
    }
    onChange([...images, value])
    setUrl("")
  }

  function handleUrlKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault()
      addUrl()
    }
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    // Check before uploading - don't send a file we won't use.
    if (images.length >= MAX_IMAGES) {
      toast.add({ title: `You can add up to ${MAX_IMAGES} images`, type: "info" })
      event.target.value = ""
      return
    }

    setUploading(true)
    try {
      const body = new FormData()
      body.append("image", file)
      const response = await fetch("/api/upload", { method: "POST", body })
      const data = await response.json().catch(() => null)

      if (!response.ok) {
        toast.add({
          title: "Upload failed",
          description: data?.error ?? "Please try again.",
          type: "error",
        })
        return
      }
      if (images.length >= MAX_IMAGES) {
        toast.add({ title: `You can add up to ${MAX_IMAGES} images`, type: "info" })
        return
      }
      onChange([...images, data.url])
      toast.add({ title: "Image uploaded", type: "success" })
    } catch {
      toast.add({
        title: "Upload failed",
        description: "Could not reach the server. Please try again.",
        type: "error",
      })
    } finally {
      setUploading(false)
      event.target.value = ""
    }
  }

  return (
    <div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            onKeyDown={handleUrlKeyDown}
            placeholder="https://example.com/image.jpg"
            aria-label="Product image URL"
            className="h-10 rounded-xl pl-10"
          />
        </div>
        <Button type="button" variant="outline" className="h-10 rounded-xl" onClick={addUrl}>
          Add
        </Button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <label
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "cursor-pointer rounded-full"
          )}
        >
          {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
          {uploading ? "Uploading…" : "Upload image"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleUpload}
            disabled={uploading || images.length >= MAX_IMAGES}
          />
        </label>
        <span className="text-[11px] text-muted-foreground">
          {images.length}/{MAX_IMAGES} images
        </span>
      </div>

      {images.length > 0 ? (
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {images.map((src) => (
            <li
              key={src}
              className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-muted"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- preview of an arbitrary user URL */}
              <img src={src} alt="" className="size-full object-cover" />
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => onChange(images.filter((image) => image !== src))}
                className="absolute top-1 right-1 flex size-6 items-center justify-center rounded-full bg-ink/80 text-paper opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
              >
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-dashed border-border py-6 text-xs text-muted-foreground">
          <ImageIcon className="size-4" />
          No images yet - add a URL or upload one
        </div>
      )}

      {error ? <p className="mt-1.5 text-xs text-destructive">{error}</p> : null}
    </div>
  )
}
