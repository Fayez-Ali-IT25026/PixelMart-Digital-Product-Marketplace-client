import {
  API_URL,
  type ApiCategory,
  type PublicApiProduct,
} from "@/lib/api/client"

export type ApiHomeStatistics = {
  products: number
  sellers: number
  categories: number
  reviews: number
  averageRating: number
}

export type ApiHomeCreator = {
  id: string
  name: string
  image: string | null
  productCount: number
}

export type ApiHomeReview = {
  id: string
  reviewerName: string
  rating: number
  comment: string
  createdAt: string | null
  product: { id: string; name: string } | null
}

export type ApiHomeData = {
  statistics: ApiHomeStatistics
  categories: ApiCategory[]
  featuredProducts: PublicApiProduct[]
  trendingProducts: PublicApiProduct[]
  featuredCreators: ApiHomeCreator[]
  recentReviews: ApiHomeReview[]
}

/** GET /public/home - every dynamic home section in one request. */
export async function fetchHomeData() {
  const response = await fetch(`${API_URL}/public/home`, { cache: "no-store" })
  const body = (await response.json().catch(() => null)) as
    | { data?: ApiHomeData; message?: string }
    | null

  if (!response.ok || !body?.data) {
    throw new Error(body?.message ?? "Couldn't load the marketplace")
  }

  return body.data
}
