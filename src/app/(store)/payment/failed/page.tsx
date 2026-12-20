import Link from "next/link"

import { CircleX } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function PaymentFailedPage() {
  return (
    <main id="main" className="flex-1">
      <div className="shell flex min-h-[60vh] items-center justify-center py-12">
        <div className="w-full max-w-lg rounded-3xl border border-border/70 bg-card p-8 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <CircleX className="size-5" />
          </span>

          <h1 className="mt-5 font-heading text-2xl font-semibold tracking-tight text-ink">
            Payment failed
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your payment could not be completed, so no products were delivered.
            Your cart is still saved and you can try again.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            If your card was charged but you don&apos;t see an order, contact
            support with your payment receipt.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link
              href="/checkout"
              className={cn(buttonVariants({ className: "rounded-full" }))}
            >
              Try again
            </Link>
            <Link
              href="/cart"
              className={cn(buttonVariants({ variant: "outline", className: "rounded-full" }))}
            >
              Back to cart
            </Link>
            <Link
              href="/contact"
              className={cn(buttonVariants({ variant: "ghost", className: "rounded-full" }))}
            >
              Contact support
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
