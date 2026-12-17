import Link from "next/link"

import { CreditCard } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function PaymentCancelledPage() {
  return (
    <main id="main" className="flex-1">
      <div className="shell flex min-h-[60vh] items-center justify-center py-12">
        <div className="w-full max-w-lg rounded-3xl border border-border/70 bg-card p-8 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <CreditCard className="size-5" />
          </span>

          <h1 className="mt-5 font-heading text-2xl font-semibold tracking-tight text-ink">
            Payment cancelled
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            No payment was taken and your cart is still saved. You can return to
            checkout whenever you&apos;re ready.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link href="/cart" className={cn(buttonVariants({ className: "rounded-full" }))}>
              Back to cart
            </Link>
            <Link
              href="/products"
              className={cn(buttonVariants({ variant: "outline", className: "rounded-full" }))}
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
