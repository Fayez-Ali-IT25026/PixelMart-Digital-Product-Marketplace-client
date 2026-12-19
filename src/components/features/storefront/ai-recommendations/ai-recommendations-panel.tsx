"use client"

import { useState, type FormEvent } from "react"

import { Loader2, Sparkles, X } from "lucide-react"

import { ExploreProductCard } from "@/components/features/storefront/explore/explore-product-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiAiRecommendations } from "@/lib/api/ai-recommendations"
import { fetchAiRecommendations } from "@/lib/api/ai-recommendations"

/** Natural-language product discovery powered by the backend AI endpoint. */
export function AiRecommendationsPanel() {
  const [query, setQuery] = useState("")
  const [result, setResult] = useState<ApiAiRecommendations | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmed = query.trim()
    if (trimmed.length < 3 || loading) return

    setLoading(true)
    setError(null)
    setResult(null)
    try {
      setResult(await fetchAiRecommendations(trimmed))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setQuery("")
    setResult(null)
    setError(null)
  }

  return (
    <section
      aria-label="AI product recommendations"
      className="rounded-3xl border border-border/70 bg-card p-4 sm:p-5"
    >
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-xl bg-brand-soft text-brand">
          <Sparkles className="size-4" />
        </span>
        <div>
          <h2 className="font-heading text-sm font-semibold text-ink">
            Ask AI to find products
          </h2>
          <p className="text-[11px] text-muted-foreground">
            Describe what you need - it only picks from real listings.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          maxLength={200}
          disabled={loading}
          placeholder="e.g. a cheap camera for vlogging"
          aria-label="Describe the product you need"
          className="h-10 flex-1 rounded-xl"
        />
        <Button
          type="submit"
          className="h-10 rounded-xl"
          disabled={loading || query.trim().length < 3}
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          {loading ? "Thinking…" : "Ask AI"}
        </Button>
        {(result || error || query) && !loading ? (
          <Button
            type="button"
            variant="ghost"
            className="h-10 rounded-xl"
            onClick={reset}
          >
            <X className="size-4" />
            Clear
          </Button>
        ) : null}
      </form>

      {loading ? (
        <div className="mt-4 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-64 w-full rounded-3xl" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-4 rounded-xl border border-destructive/25 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      ) : result ? (
        result.recommendations.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            No matching products. Try describing your need differently.
          </div>
        ) : (
          <div className="mt-4">
            {result.summary ? (
              <p className="mb-3 text-sm text-muted-foreground">{result.summary}</p>
            ) : null}
            <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {result.recommendations.map((product) => (
                <ExploreProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )
      ) : null}
    </section>
  )
}
