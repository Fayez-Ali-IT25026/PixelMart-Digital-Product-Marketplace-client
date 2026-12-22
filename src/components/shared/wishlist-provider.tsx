"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"

import { toast } from "@/components/ui/toast"
import type { ApiWishlistItem } from "@/lib/api/client"
import {
  addWishlistItem,
  fetchWishlist,
  removeWishlistItem,
} from "@/lib/api/wishlist"
import { authClient } from "@/lib/auth/auth-client"

type WishlistContextValue = {
  items: ApiWishlistItem[]
  count: number
  loading: boolean
  error: string | null
  pendingId: string | null
  /** Shared session info so each wishlist button doesn't refetch it. */
  user: { id: string; role?: string | null } | null
  sessionPending: boolean
  isWishlisted: (productId: string) => boolean
  toggle: (productId: string) => Promise<void>
  remove: (productId: string) => Promise<void>
  refresh: () => Promise<void>
}

const WishlistContext = createContext<WishlistContextValue | null>(null)

/**
 * Keeps one wishlist state for the whole app so the heart icon stays in sync
 * between Explore, Product Details, the header and the Wishlist page.
 */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user
  const userId = user?.id
  const isBuyer = user?.role === "buyer"

  const [items, setItems] = useState<ApiWishlistItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)

  async function refresh() {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchWishlist()
      setItems(data.items)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load your wishlist")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isPending) return

    let cancelled = false

    async function load() {
      // Wishlists are buyer-only - sellers and admins have none.
      if (!userId || !isBuyer) {
        if (!cancelled) setItems([])
        return
      }

      setLoading(true)
      setError(null)
      try {
        const data = await fetchWishlist()
        if (!cancelled) setItems(data.items)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Couldn't load your wishlist")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [isPending, userId, isBuyer])

  function isWishlisted(productId: string) {
    return items.some((item) => item.productId === productId)
  }

  async function toggle(productId: string) {
    if (!userId || !isBuyer || pendingId) return

    setPendingId(productId)
    const wasSaved = isWishlisted(productId)

    try {
      if (wasSaved) {
        await removeWishlistItem(productId)
        setItems((current) =>
          current.filter((item) => item.productId !== productId)
        )
        toast.add({ title: "Removed from wishlist", type: "success" })
      } else {
        await addWishlistItem(productId)
        toast.add({ title: "Saved to wishlist", type: "success" })
        await refresh()
      }
    } catch (err) {
      toast.add({
        title: wasSaved ? "Couldn't remove from wishlist" : "Couldn't save to wishlist",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      })
    } finally {
      setPendingId(null)
    }
  }

  async function remove(productId: string) {
    if (pendingId) return

    setPendingId(productId)
    try {
      await removeWishlistItem(productId)
      setItems((current) => current.filter((item) => item.productId !== productId))
      toast.add({ title: "Removed from wishlist", type: "success" })
    } catch (err) {
      toast.add({
        title: "Couldn't remove from wishlist",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      })
    } finally {
      setPendingId(null)
    }
  }

  return (
    <WishlistContext.Provider
      value={{
        items,
        count: items.length,
        loading,
        error,
        pendingId,
        user: user ?? null,
        sessionPending: isPending,
        isWishlisted,
        toggle,
        remove,
        refresh,
      }}
    >
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider")
  }
  return context
}
