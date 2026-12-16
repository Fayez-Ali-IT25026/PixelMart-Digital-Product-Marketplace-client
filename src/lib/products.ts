/** Orders at or above this amount (Taka) ship free. */
export const FREE_SHIPPING_THRESHOLD = 9_900

export type ArtGlyph =
  | "headphones"
  | "watch"
  | "sneaker"
  | "camera"
  | "speaker"
  | "keyboard"
  | "gamepad"
  | "backpack"

export type ArtTone = "sand" | "sage" | "clay" | "sky" | "butter" | "lilac"

export type Product = {
  id: string
  name: string
  category: string
  price: number
  compareAt?: number
  rating: number
  reviews: number
  badge?: string
  blurb: string
  glyph: ArtGlyph
  tone: ArtTone
}

export const products: Product[] = [
  {
    id: "aurora-max",
    name: "Aurora Max Headphones",
    category: "Audio",
    price: 29900,
    compareAt: 34900,
    rating: 4.9,
    reviews: 1284,
    badge: "Best seller",
    blurb: "Adaptive noise cancelling · 40h battery",
    glyph: "headphones",
    tone: "sand",
  },
  {
    id: "pulse-watch",
    name: "Pulse Watch Ultra",
    category: "Wearables",
    price: 23900,
    rating: 4.8,
    reviews: 862,
    badge: "New",
    blurb: "AMOLED display · 7-day battery",
    glyph: "watch",
    tone: "sage",
  },
  {
    id: "aero-runner",
    name: "Aero Runner 02",
    category: "Footwear",
    price: 12900,
    compareAt: 16900,
    rating: 4.7,
    reviews: 543,
    blurb: "Knit upper · Cloud-foam sole",
    glyph: "sneaker",
    tone: "clay",
  },
  {
    id: "lumen-x100",
    name: "Lumen X100 Camera",
    category: "Cameras",
    price: 89900,
    rating: 4.9,
    reviews: 214,
    badge: "Pro pick",
    blurb: "26MP sensor · 4K60 video",
    glyph: "camera",
    tone: "sky",
  },
  {
    id: "orbit-mini",
    name: "Orbit Mini Speaker",
    category: "Audio",
    price: 6900,
    rating: 4.6,
    reviews: 1902,
    blurb: "360° sound · 16h playtime",
    glyph: "speaker",
    tone: "butter",
  },
  {
    id: "tactile-pro",
    name: "Tactile Pro Keyboard",
    category: "Desk",
    price: 14900,
    compareAt: 18900,
    rating: 4.8,
    reviews: 731,
    blurb: "Hot-swap switches · Wireless",
    glyph: "keyboard",
    tone: "lilac",
  },
]
