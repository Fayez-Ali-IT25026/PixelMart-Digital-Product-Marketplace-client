import Link from "next/link"

import { PackageSearch } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-20">
      <div className="flex max-w-md flex-col items-center gap-3 text-center">
        <PackageSearch className="size-10 text-muted-foreground/60" />
        <p className="text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
          404
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-ink">
          Page not found
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Link href="/" className={cn(buttonVariants({ className: "rounded-full" }))}>
            Back to home
          </Link>
          <Link
            href="/products"
            className={cn(buttonVariants({ variant: "outline", className: "rounded-full" }))}
          >
            Explore products
          </Link>
        </div>
      </div>
    </main>
  )
}
