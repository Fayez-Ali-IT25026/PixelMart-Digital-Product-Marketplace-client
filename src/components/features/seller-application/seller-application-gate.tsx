"use client"

import Link from "next/link"

import { Loader2, Store } from "lucide-react"

import { SellerApplicationPanel } from "@/components/features/seller-application/seller-application-panel"
import { buttonVariants } from "@/components/ui/button"
import { authClient } from "@/lib/auth/auth-client"
import { cn } from "@/lib/utils"

/** Shows the application flow only to signed-in buyers. */
export function SellerApplicationGate() {
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user

  if (isPending) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
        <span className="sr-only">Checking your account…</span>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="rounded-3xl border border-border/70 bg-card p-6 text-center sm:p-8">
        <Store className="mx-auto size-7 text-muted-foreground/60" />
        <h2 className="mt-3 font-heading text-xl font-semibold text-ink">
          Sign in to apply
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Create a free buyer account first - you can apply to sell right after.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link
            href="/signin?redirect=%2Fbecome-seller"
            className={cn(buttonVariants({ className: "rounded-full" }))}
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className={cn(buttonVariants({ variant: "outline", className: "rounded-full" }))}
          >
            Create account
          </Link>
        </div>
      </div>
    )
  }

  if (user.role === "seller") {
    return (
      <div className="rounded-3xl border border-emerald-500/25 bg-emerald-500/5 p-6 text-center sm:p-8">
        <Store className="mx-auto size-7 text-emerald-600" />
        <h2 className="mt-3 font-heading text-xl font-semibold text-ink">
          You&apos;re already a seller
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your store, products and earnings from the seller dashboard.
        </p>
        <Link
          href="/dashboard/seller"
          className={cn(buttonVariants({ className: "mt-5 rounded-full" }))}
        >
          Open Seller Dashboard
        </Link>
      </div>
    )
  }

  if (user.role === "admin") {
    return (
      <div className="rounded-3xl border border-border/70 bg-card p-6 text-center sm:p-8">
        <Store className="mx-auto size-7 text-muted-foreground/60" />
        <h2 className="mt-3 font-heading text-xl font-semibold text-ink">
          Admin accounts can&apos;t apply as sellers
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          You review seller applications from the admin dashboard instead.
        </p>
        <Link
          href="/dashboard/admin/sellers"
          className={cn(buttonVariants({ className: "mt-5 rounded-full" }))}
        >
          Seller Applications
        </Link>
      </div>
    )
  }

  return <SellerApplicationPanel />
}
