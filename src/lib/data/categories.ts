import type { ArtGlyph, ArtTone } from "@/lib/data/products"

export type Category = {
  name: string
  slug: string
  count: number
  glyph: ArtGlyph
  tone: ArtTone
  /** Bento span on the 12-column desktop grid. */
  span: string
}

export const categories: Category[] = [
  { name: "Audio", slug: "audio", count: 42, glyph: "headphones", tone: "sand", span: "lg:col-span-5" },
  { name: "Wearables", slug: "wearables", count: 28, glyph: "watch", tone: "sage", span: "lg:col-span-4" },
  { name: "Gaming", slug: "gaming", count: 35, glyph: "gamepad", tone: "lilac", span: "lg:col-span-3" },
  { name: "Footwear", slug: "footwear", count: 19, glyph: "sneaker", tone: "clay", span: "lg:col-span-3" },
  { name: "Cameras", slug: "cameras", count: 24, glyph: "camera", tone: "sky", span: "lg:col-span-4" },
  { name: "Accessories", slug: "accessories", count: 51, glyph: "backpack", tone: "butter", span: "lg:col-span-5" },
]
