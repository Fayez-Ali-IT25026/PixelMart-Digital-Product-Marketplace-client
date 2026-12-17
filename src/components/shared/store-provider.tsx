"use client"

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react"

type StoreContextValue = {
  cartCount: number
  wishlist: string[]
  addToCart: (productId: string) => void
  toggleWishlist: (productId: string) => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<string[]>([])
  const [wishlist, setWishlist] = useState<string[]>([])

  function addToCart(productId: string) {
    setCartItems((items) => [...items, productId])
  }

  function toggleWishlist(productId: string) {
    setWishlist((items) =>
      items.includes(productId)
        ? items.filter((id) => id !== productId)
        : [...items, productId]
    )
  }

  return (
    <StoreContext.Provider
      value={{ cartCount: cartItems.length, wishlist, addToCart, toggleWishlist }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) {
    throw new Error("useStore must be used within a StoreProvider")
  }
  return context
}
