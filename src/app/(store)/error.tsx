"use client"

import { useEffect } from "react"

import Link from "next/link"

import { RotateCcw, ShieldAlert } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"

export default function StoreError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main id="main" className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="flex max-w-md flex-col items-center gap-3 rounded-3xl border border-destructive/25 bg-destructive/5 px-6 py-12 text-center">
        <ShieldAlert className="size-8 text-destructive" />
        <h1 className="font-heading text-xl font-semibold text-ink">
          Something went wrong
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          We couldn&apos;t load this page. The marketplace API may be offline.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Button onClick={reset} className="rounded-full">
            <RotateCcw className="size-4" />
            Try again
          </Button>
          <Link
            href="/products"
            className={buttonVariants({ variant: "outline", className: "rounded-full" })}
          >
            Browse products
          </Link>
        </div>
      </div>
    </main>
  )
}
