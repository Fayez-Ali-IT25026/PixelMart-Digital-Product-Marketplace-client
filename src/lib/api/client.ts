/**
 * Base URL of the Express API (`api/`).
 * Override with NEXT_PUBLIC_API_URL in production.
 */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1"

/**
 * Asks Better Auth for a short-lived JWT for the current session.
 * The Express API verifies it against Better Auth's JWKS.
 */
export async function getAuthToken() {
  const response = await fetch("/api/auth/token", { credentials: "same-origin" })
  if (!response.ok) return null

  const data = (await response.json()) as { token?: string }
  return data.token ?? null
}

export type ApiProductStatus = "pending" | "approved" | "rejected" | "archived"

/** Shape of a product document returned by the seller API. */
export type ApiProduct = {
  _id: string
  name: string
  shortDescription: string | null
  description: string
  category: string
  price: number
  discountPrice: number | null
  stock: number
  images: string[]
  brand: string | null
  sku: string | null
  fileType: string | null
  fileSizeBytes: number | null
  fileUrl: string | null
  fileName: string | null
  tags: string[]
  ratingAverage: number
  ratingCount: number
  /** Units sold - filled by the seller product list. */
  sales?: number
  status: ApiProductStatus
  rejectionReason: string | null
  reviewedAt: string | null
  archivedAt: string | null
  createdAt: string | null
  updatedAt: string | null
}

/** Product as returned by the admin moderation API. */
export type AdminApiProduct = {
  id: string
  name: string
  shortDescription: string | null
  description: string
  category: string
  price: number
  discountPrice: number | null
  stock: number
  images: string[]
  brand: string | null
  sku: string | null
  fileType: string | null
  fileUrl: string | null
  status: ApiProductStatus
  rejectionReason: string | null
  reviewedAt: string | null
  reviewedByName: string | null
  archivedAt: string | null
  sellerId: string
  sellerName: string
  sellerEmail: string
  createdAt: string | null
  updatedAt: string | null
}

export type ApiUserRole = "admin" | "seller" | "buyer"
export type ApiUserStatus = "active" | "blocked"

/** The signed-in user's own profile. */
export type ApiProfile = {
  id: string
  name: string
  email: string
  image: string | null
  phone: string | null
  bio: string | null
  contactInfo: string | null
  location: string | null
  gender: string | null
  dateOfBirth: string | null
  role: ApiUserRole
  status: ApiUserStatus
  createdAt: string | null
}

/** Safe user profile returned by the admin API. */
export type ApiUser = {
  id: string
  name: string
  email: string
  role: ApiUserRole
  status: ApiUserStatus
  image: string | null
  emailVerified: boolean
  createdAt: string | null
  updatedAt: string | null
}

export type PaginationMeta = {
  page: number
  limit: number
  total: number
  totalPages: number
}

/** Product as returned by the public explore API. */
export type PublicApiProduct = {
  id: string
  name: string
  shortDescription: string | null
  description: string
  category: string
  price: number
  discountPrice: number | null
  stock: number
  images: string[]
  brand: string | null
  fileType: string | null
  fileSizeBytes: number | null
  tags: string[]
  ratingAverage: number
  ratingCount: number
  sellerId: string
  sellerName: string
  createdAt: string | null
  updatedAt: string | null
}

/** Public seller profile - never includes email. */
export type PublicApiSeller = {
  id: string
  name: string
  image: string | null
  bio: string | null
  contactInfo: string | null
  memberSince: string | null
}

/** One priced cart line, computed by the backend from current product data. */
export type ApiCartItem = {
  productId: string
  name: string
  image: string | null
  sellerId: string
  sellerName: string
  price: number
  discountPrice: number | null
  effectivePrice: number
  quantity: number
  lineTotal: number
  stock: number
  available: boolean
  reason: string | null
}

export type ApiCartSummary = {
  itemCount: number
  subtotal: number
  discount: number
  finalAmount: number
}

export type ApiCart = {
  items: ApiCartItem[]
  summary: ApiCartSummary
}

export type ApiCheckoutQuote = ApiCart & {
  mode: "cart" | "buy-now"
  canCheckout: boolean
}

export type ApiOrderStatus = "pending" | "paid" | "cancelled" | "refunded"

/** Minimal payment status returned for the buyer's own order. */
export type ApiCheckoutStatus = {
  orderId: string
  status: ApiOrderStatus
  paidAt: string | null
}

export type ApiBuyerOrderItem = {
  productId: string
  name: string
  price: number
  quantity: number
  lineTotal: number
  image: string | null
}

/** One of the authenticated buyer's own orders. */
export type ApiBuyerOrder = {
  id: string
  status: ApiOrderStatus
  currency: string
  subtotal: number
  discount: number
  total: number
  items: ApiBuyerOrderItem[]
  itemCount: number
  stripePaymentIntentId: string | null
  stripeCheckoutSessionId: string | null
  paidAt: string | null
  createdAt: string | null
  updatedAt: string | null
}

/** A recorded download access in the buyer dashboard. */
export type ApiDownloadItem = {
  productId: string
  name: string
  image: string | null
  fileType: string | null
  fileSizeBytes: number | null
  lastAccessedAt: string | null
  downloadCount: number
}

export type ApiBuyerOverview = {
  statistics: {
    totalPurchases: number
    purchasedProducts: number
    totalAmountSpent: number
    wishlistItems: number
    downloadableProducts: number
    totalReviews: number
  }
  recentPurchases: ApiBuyerOrder[]
  recentDownloads: ApiDownloadItem[]
}

/** Active category with its approved product count. */
export type ApiCategory = {
  name: string
  slug: string
  productCount: number
}

export type ApiSellerOverviewStatistics = {
  totalProducts: number
  approvedProducts: number
  pendingProducts: number
  rejectedProducts: number
  totalSales: number
  estimatedEarnings: number
  averageProductRating: number
  commissionRate: number
}

export type ApiMonthlySalesPoint = {
  month: string
  label: string
  sales: number
  earnings: number
}

export type ApiBestSellingProduct = {
  productId: string
  name: string
  image: string | null
  sold: number
  revenue: number
}

export type ApiSellerOverview = {
  statistics: ApiSellerOverviewStatistics
  monthlyPerformance: ApiMonthlySalesPoint[]
  bestSellers: ApiBestSellingProduct[]
}

export type ApiSellerSaleItem = {
  orderId: string
  productId: string
  productName: string
  image: string | null
  purchasedAt: string
  quantity: number
  unitPrice: number
  grossSale: number
  commission: number
  netEarnings: number
}

export type ApiSellerSales = {
  items: ApiSellerSaleItem[]
  summary: {
    grossSales: number
    commission: number
    netEarnings: number
    totalQuantity: number
  }
  meta: PaginationMeta
}

/** Review row in the admin moderation table. */
export type ApiAdminReview = {
  id: string
  reviewerId: string
  reviewerName: string
  productId: string
  productName: string
  rating: number
  comment: string
  createdAt: string | null
  updatedAt: string | null
  removed: boolean
  removalReason: string | null
  removedAt: string | null
}

export type ApiAdminReviewDetails = ApiAdminReview & {
  productCategory: string | null
  productImage: string | null
  productAvailable: boolean
  removedByName: string | null
}

export type ApiAdminOrderItem = {
  productId: string
  name: string
  image: string | null
  price: number
  quantity: number
  lineTotal: number
}

/** An order as returned by the admin order management API. */
export type ApiAdminOrder = {
  id: string
  userId: string
  buyerName: string
  buyerEmail: string
  items: ApiAdminOrderItem[]
  itemCount: number
  subtotal: number
  discount: number
  total: number
  currency: string
  status: ApiOrderStatus
  stripeCheckoutSessionId: string | null
  stripePaymentIntentId: string | null
  paidAt: string | null
  createdAt: string | null
  updatedAt: string | null
}

/** One Stripe transaction as returned by the admin payments API. */
export type ApiAdminPayment = {
  transactionId: string
  paymentIntentId: string | null
  checkoutSessionId: string | null
  orderId: string
  buyerName: string
  buyerEmail: string
  gateway: string
  amount: number
  currency: string
  status: ApiOrderStatus
  validatedAt: string | null
  createdAt: string | null
}

export type ApiAdminPaymentDetails = ApiAdminPayment & {
  items: Array<{
    productId: string
    name: string
    price: number
    quantity: number
    lineTotal: number
  }>
  subtotal: number
  discount: number
  total: number
}

export type ApiSellerReviewItem = {
  id: string
  customerName: string
  customerImage: string | null
  productId: string
  productName: string
  productImage: string | null
  rating: number
  comment: string
  createdAt: string | null
}

export type ApiSellerReviews = {
  items: ApiSellerReviewItem[]
  products: Array<{ id: string; name: string }>
  summary: {
    averageRating: number
    totalReviews: number
  }
  meta: PaginationMeta
}

export type ApiReview = {
  id: string
  productId: string
  userId: string
  reviewerName: string
  rating: number
  text: string
  verifiedPurchase: true
  createdAt: string | null
  updatedAt: string | null
}

export type ApiReviewSummary = {
  average: number
  count: number
}

export type ApiReviewEligibility = {
  canReview: boolean
  hasPurchased: boolean
  isSeller: boolean
  reason: string | null
  myReview: ApiReview | null
}

/** A review in the buyer's own review list, with its product summary. */
export type ApiMyReview = ApiReview & {
  product: {
    id: string
    name: string
    category: string
    image: string | null
  } | null
}

/** One saved product in the buyer's wishlist. */
export type ApiWishlistItem = {
  productId: string
  name: string
  category: string
  image: string | null
  sellerId: string
  sellerName: string
  price: number
  discountPrice: number | null
  ratingAverage: number
  ratingCount: number
  available: boolean
  reason: string | null
}

export type ApiWishlist = {
  items: ApiWishlistItem[]
  total: number
}

/** A purchased product that hasn't been reviewed yet. */
export type ApiReviewableProduct = {
  id: string
  name: string
  category: string
  image: string | null
  price: number
  purchasedAt: string | null
}

export type ApiSellerApplicationStatus = "pending" | "approved" | "rejected"

/** Seller application with the applicant's safe profile info joined in. */
export type ApiSellerApplication = {
  id: string
  userId: string
  applicantName: string
  applicantEmail: string
  status: ApiSellerApplicationStatus
  businessName: string
  businessDescription: string
  phone: string
  address: string
  website: string | null
  submittedAt: string
  reviewedAt: string | null
  reviewedBy: string | null
  reviewedByName?: string | null
  rejectionReason: string | null
}

/**
 * Fetches the API with the session JWT attached.
 * Throws when there is no valid token (session expired).
 */
export async function authFetch(path: string, init?: RequestInit) {
  const token = await getAuthToken()
  if (!token) throw new Error("Session expired")

  return fetch(`${API_URL}${path}`, {
    ...init,
    headers: { ...init?.headers, authorization: `Bearer ${token}` },
  })
}
