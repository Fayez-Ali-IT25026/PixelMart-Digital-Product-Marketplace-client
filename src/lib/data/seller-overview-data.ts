import type { ArtGlyph, ArtTone } from "@/lib/data/products"

/**
 * Temporary illustrative data for the Seller Overview.
 *
 * Every export is typed, so when the real API is ready we only replace the
 * values here (or fetch them in the page) - the UI components stay unchanged.
 */

export type ProductStatusStats = {
  total: number
  approved: number
  pending: number
  rejected: number
}

export type MonthlyPerformancePoint = {
  month: string
  sales: number
  earnings: number
}

export type BestSeller = {
  id: string
  name: string
  price: number
  totalSales: number
  rating: number
  glyph: ArtGlyph
  tone: ArtTone
}

export const productStats: ProductStatusStats = {
  total: 48,
  approved: 31,
  pending: 12,
  rejected: 5,
}

const monthlySales = [
  { month: "May", sales: 182000 },
  { month: "Jun", sales: 214000 },
  { month: "Jul", sales: 168000 },
  { month: "Aug", sales: 246000 },
  { month: "Sep", sales: 289000 },
  { month: "Oct", sales: 312000 },
  { month: "Nov", sales: 268000 },
  { month: "Dec", sales: 341000 },
]

/**
 * Illustrative 90% payout per month. The real 90/10 split is always
 * calculated on the server, never in the frontend.
 */
export const monthlyPerformance: MonthlyPerformancePoint[] = monthlySales.map(
  ({ month, sales }) => ({ month, sales, earnings: Math.round(sales * 0.9) })
)

const totalSales = monthlyPerformance.reduce((sum, month) => sum + month.sales, 0)

export const salesSummary = {
  totalSales,
  estimatedEarnings: Math.round(totalSales * 0.9),
  commissionRate: 10,
}

export const bestSellers: BestSeller[] = [
  {
    id: "aurora-max",
    name: "Aurora Max Headphones",
    price: 29900,
    totalSales: 214,
    rating: 4.9,
    glyph: "headphones",
    tone: "sand",
  },
  {
    id: "pulse-watch",
    name: "Pulse Watch Ultra",
    price: 23900,
    totalSales: 168,
    rating: 4.8,
    glyph: "watch",
    tone: "sage",
  },
  {
    id: "orbit-mini",
    name: "Orbit Mini Speaker",
    price: 6900,
    totalSales: 152,
    rating: 4.6,
    glyph: "speaker",
    tone: "butter",
  },
  {
    id: "tactile-pro",
    name: "Tactile Pro Keyboard",
    price: 14900,
    totalSales: 121,
    rating: 4.8,
    glyph: "keyboard",
    tone: "lilac",
  },
  {
    id: "aero-runner",
    name: "Aero Runner 02",
    price: 12900,
    totalSales: 96,
    rating: 4.7,
    glyph: "sneaker",
    tone: "clay",
  },
]
