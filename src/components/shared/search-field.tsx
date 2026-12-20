"use client"

import { useState, type FormEvent } from "react"

import { useRouter } from "next/navigation"

import { Search, X } from "lucide-react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type SearchFieldProps = {
  className?: string
  /** Called after a valid search is submitted (e.g. to close a mobile menu). */
  onSearch?: () => void
}

/**
 * Reusable product search. Submits to the Explore page, which reads
 * ?search= and filters through the backend.
 */
export function SearchField({ className, onSearch }: SearchFieldProps) {
  const router = useRouter()
  const [value, setValue] = useState("")

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const keyword = value.trim()
    // Empty searches are ignored.
    if (!keyword) return

    onSearch?.()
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
