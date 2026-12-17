"use client"

import { useState } from "react"

import { ImageOff } from "lucide-react"

import { cn } from "@/lib/utils"

type ProductGalleryProps = {
  images: string[]
  name: string
}

/** Main image plus switchable previews, with broken-image fallbacks. */
export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [active, setActive] = useState(0)
  const [broken, setBroken] = useState<Record<number, boolean>>({})

  const activeImage = images[active]

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-border/70 bg-muted">
        {activeImage && !broken[active] ? (
          // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
          <img
            src={activeImage}
            alt={name}
            onError={() => setBroken((current) => ({ ...current, [active]: true }))}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageOff className="size-8" strokeWidth={1.4} />
            <span className="text-xs">No preview available</span>
          </div>
        )}
      </div>

      {images.length > 1 ? (
        <div
          role="group"
          aria-label="Product images"
          className="grid grid-cols-5 gap-2"
        >
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show image ${index + 1}`}
              aria-pressed={index === active}
              className={cn(
                "relative aspect-square overflow-hidden rounded-xl border bg-muted transition-all",
                index === active
                  ? "border-ink ring-2 ring-ink/15"
                  : "border-border/70 opacity-80 hover:opacity-100"
              )}
            >
              {broken[index] ? (
                <span className="flex size-full items-center justify-center text-muted-foreground">
                  <ImageOff className="size-4" />
                </span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
                <img
                  src={image}
                  alt=""
                  onError={() =>
                    setBroken((current) => ({ ...current, [index]: true }))
                  }
                  className="size-full object-cover"
                />
              )}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
