import {
  Backpack,
  Camera,
  Footprints,
  Gamepad2,
  Headphones,
  Keyboard,
  Speaker,
  Watch,
  type LucideIcon,
} from "lucide-react"

import type { ArtGlyph, ArtTone } from "@/lib/data/products"
import { cn } from "@/lib/utils"

export const glyphIcons: Record<ArtGlyph, LucideIcon> = {
  headphones: Headphones,
  watch: Watch,
  sneaker: Footprints,
  camera: Camera,
  speaker: Speaker,
  keyboard: Keyboard,
  gamepad: Gamepad2,
  backpack: Backpack,
}

export const artTones: Record<ArtTone, { background: string; glow: string }> = {
  sand: {
    background: "linear-gradient(135deg, #f7ecdb 0%, #efdcbf 55%, #e4c69b 100%)",
    glow: "rgba(255, 255, 255, 0.7)",
  },
  sage: {
    background: "linear-gradient(135deg, #eef0e2 0%, #dfe4cd 55%, #c9d2af 100%)",
    glow: "rgba(255, 255, 255, 0.65)",
  },
  clay: {
    background: "linear-gradient(135deg, #f8e8df 0%, #f0d2c2 55%, #e3b098 100%)",
    glow: "rgba(255, 255, 255, 0.6)",
  },
  sky: {
    background: "linear-gradient(135deg, #e9eef0 0%, #d8e2e6 55%, #bcccd3 100%)",
    glow: "rgba(255, 255, 255, 0.65)",
  },
  butter: {
    background: "linear-gradient(135deg, #f8f1da 0%, #f1e5c0 55%, #e4d097 100%)",
    glow: "rgba(255, 255, 255, 0.7)",
  },
  lilac: {
    background: "linear-gradient(135deg, #ede9f2 0%, #ded7e9 55%, #c8badd 100%)",
    glow: "rgba(255, 255, 255, 0.65)",
  },
}

type ProductArtProps = {
  glyph: ArtGlyph
  tone: ArtTone
  /** Small caption printed in the corner of the artwork. */
  caption?: string
  className?: string
  iconClassName?: string
}

/**
 * Illustrated product artwork used across cards, banners and the hero.
 * Purely decorative: gradients, rings and a large line icon.
 */
export function ProductArt({
  glyph,
  tone,
  caption = "PixelMart",
  className,
  iconClassName,
}: ProductArtProps) {
  const Icon = glyphIcons[glyph]
  const palette = artTones[tone]

  return (
    <div
      className={cn("relative isolate overflow-hidden", className)}
      style={{ background: palette.background }}
      aria-hidden
    >
      <div
        className="absolute -top-16 -left-16 size-56 rounded-full blur-2xl"
        style={{ background: palette.glow }}
      />
      <div className="absolute inset-0 bg-dots opacity-50" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative flex items-center justify-center">
          <div className="absolute size-36 rounded-full border border-white/60 sm:size-44" />
          <div className="absolute size-24 rounded-full bg-white/30 backdrop-blur-[2px] sm:size-28" />
          <Icon
            className={cn("relative size-14 text-ink/75 sm:size-16", iconClassName)}
            strokeWidth={1.1}
          />
        </div>
      </div>
      <span className="absolute top-4 left-4 size-1.5 rounded-full bg-ink/20" />
      <span className="absolute top-4 right-4 text-base leading-none font-light text-ink/25">
        +
      </span>
      <span className="absolute bottom-4 left-4 text-[9px] font-medium tracking-[0.24em] text-ink/40 uppercase">
        {caption}
      </span>
    </div>
  )
}
