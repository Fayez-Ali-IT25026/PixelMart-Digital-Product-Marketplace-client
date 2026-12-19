"use client"

import { useState, type FormEvent } from "react"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react"

import { SiteLogo } from "@/components/layout/site-logo"
import { useStore } from "@/components/shared/store-provider"
import { useWishlist } from "@/components/shared/wishlist-provider"
import { AccountMenu, MobileAccountCard } from "@/components/layout/user-menu"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { FREE_SHIPPING_THRESHOLD } from "@/lib/data/products"
import { cn, formatPrice } from "@/lib/utils"

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "About", href: "/about" },
  { label: "Become a Seller", href: "/become-seller" },
]

function SearchField({
  className,
  onSearch,
}: {
  className?: string
  onSearch?: () => void
}) {
  const router = useRouter()
  const [value, setValue] = useState("")

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const keyword = value.trim()
    // Empty searches are ignored.
    if (!keyword) return

    onSearch?.()
    // The Explore page reads ?search= and applies it as a filter.
    router.push(`/products?search=${encodeURIComponent(keyword)}`)
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        "flex h-10 items-center gap-2.5 rounded-full border border-border bg-card/70 px-4 text-muted-foreground transition-all focus-within:border-ink/25 focus-within:bg-card focus-within:ring-4 focus-within:ring-ink/5",
        className
      )}
    >
      <button
        type="submit"
        aria-label="Search products"
        className="shrink-0 transition-colors hover:text-ink"
      >
        <Search className="size-4" />
      </button>

      <Input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-label="Search products"
        placeholder="Search products"
        className="h-auto border-0 bg-transparent p-0 text-sm shadow-none focus-visible:ring-0 dark:bg-transparent"
      />

      {value ? (
        <button
          type="button"
          onClick={() => setValue("")}
          aria-label="Clear search"
          className="flex size-5 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-muted hover:text-ink"
        >
          <X className="size-3.5" />
        </button>
      ) : (
        <kbd className="hidden rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:block">
          ⌘K
        </kbd>
      )}
    </form>
  )
}

export function SiteHeader() {
  const pathname = usePathname()
  const { cartCount } = useStore()
  const wishlist = useWishlist()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-ink text-paper">
        <div className="shell flex h-9 items-center justify-center gap-3 overflow-hidden text-[10px] font-medium tracking-[0.14em] uppercase">
          <span className="whitespace-nowrap">
            Free express shipping over {formatPrice(FREE_SHIPPING_THRESHOLD)}
          </span>
          <span className="text-paper/30" aria-hidden>
            /
          </span>
          <span className="whitespace-nowrap">30-day returns</span>
          <span className="hidden text-paper/30 sm:inline" aria-hidden>
            /
          </span>
          <span className="hidden whitespace-nowrap sm:inline">New drops every Friday</span>
        </div>
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
        <div className="shell flex h-16 items-center justify-between gap-4 md:h-[4.5rem]">
          <div className="flex items-center gap-10">
            <Link href="/" aria-label="PIXELMART home" className="shrink-0">
              <SiteLogo />
            </Link>
            <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
              {navLinks.map((link) => {
                const active = link.href === "/" ? pathname === "/" : pathname === link.href
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={cn(
                      "relative py-1 text-sm font-medium text-muted-foreground transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-ink after:transition-transform hover:text-ink hover:after:scale-x-100",
                      active && "text-ink after:scale-x-100"
                    )}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <SearchField className="hidden w-56 xl:flex" />

            <Link
              href="/dashboard/buyer/wishlist"
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon" }),
                "size-9 rounded-full text-ink"
              )}
              aria-label={`Wishlist, ${wishlist.count} items`}
            >
              <span className="relative">
                <Heart className="size-[18px]" />
                {wishlist.count > 0 ? (
                  <span className="absolute -top-1.5 -right-2 flex size-4 items-center justify-center rounded-full bg-brand text-[9px] font-semibold text-brand-foreground">
                    {wishlist.count}
                  </span>
                ) : null}
              </span>
            </Link>

            <Link
              href="/cart"
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon" }),
                "size-9 rounded-full text-ink"
              )}
              aria-label={`Shopping cart, ${cartCount} items`}
            >
              <span className="relative">
                <ShoppingBag className="size-[18px]" />
                {cartCount > 0 ? (
                  <span className="absolute -top-1.5 -right-2 flex size-4 items-center justify-center rounded-full bg-brand text-[9px] font-semibold text-brand-foreground">
                    {cartCount}
                  </span>
                ) : null}
              </span>
            </Link>

            <AccountMenu />

            {/* Mobile navigation */}
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-9 rounded-full text-ink lg:hidden"
                    aria-label="Open menu"
                  />
                }
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent className="w-[86%] gap-0 p-0 sm:max-w-sm">
                <SheetHeader className="border-b px-5 py-5">
                  <SheetTitle className="sr-only">Menu</SheetTitle>
                  <SheetDescription className="sr-only">
                    Browse PIXELMART navigation and search
                  </SheetDescription>
                  <SiteLogo />
                </SheetHeader>
                <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-6">
                  <SearchField className="w-full" onSearch={() => setMenuOpen(false)} />
                  <nav className="flex flex-col" aria-label="Mobile">
                    {navLinks.map((link, index) => (
                      <Link
                        key={link.label}
                        href={link.href}
                        className="group flex items-center justify-between border-b border-border/70 py-4 text-lg font-medium tracking-tight text-ink"
                      >
                        {link.label}
                        <span className="font-mono text-xs text-muted-foreground/60">
                          0{index + 1}
                        </span>
                      </Link>
                    ))}
                  </nav>
                  <MobileAccountCard />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  )
}
