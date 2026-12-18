"use client"

import { useEffect, useState } from "react"

import { ShieldAlert } from "lucide-react"

import { CategoriesSection } from "@/components/features/storefront/categories-section"
import { CustomerReviews } from "@/components/features/storefront/customer-reviews"
import { FeaturedCreators } from "@/components/features/storefront/featured-creators"
import { FeaturedProducts } from "@/components/features/storefront/featured-products"
import { Hero } from "@/components/features/storefront/hero"
import { Newsletter } from "@/components/features/storefront/newsletter"
import { PromoBanner } from "@/components/features/storefront/promo-banner"
import { TrendingProducts } from "@/components/features/storefront/trending-products"
import { WhyChooseUs } from "@/components/features/storefront/why-choose-us"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ApiHomeData } from "@/lib/api/home"
import { fetchHomeData } from "@/lib/api/home"

function DataSectionsSkeleton() {
  return (
    <div className="shell flex flex-col gap-8 py-16 md:py-24">
      <div>
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-4 h-9 w-64" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
          <Skeleton key={index} className="h-40 w-full rounded-3xl sm:h-44" />
        ))}
      </div>
      <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div key={index} className="flex flex-col gap-3">
            <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function HomeView() {
  const [data, setData] = useState<ApiHomeData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const home = await fetchHomeData()
        if (!cancelled) setData(home)
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Couldn't load the marketplace."
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  return (
    <main id="main" className="flex-1">
      <Hero
        statistics={data?.statistics ?? null}
        featured={data?.featuredProducts[0] ?? null}
      />

      {error ? (
        <div className="shell flex flex-col items-center gap-3 py-12 text-center">
          <ShieldAlert className="size-6 text-destructive" />
          <p className="text-sm font-medium text-destructive">{error}</p>
          <Button
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => setRefreshKey((key) => key + 1)}
          >
            Try again
          </Button>
        </div>
      ) : loading ? (
        <DataSectionsSkeleton />
      ) : data ? (
        <>
          <CategoriesSection categories={data.categories} />
          <FeaturedProducts products={data.featuredProducts} />
          <TrendingProducts products={data.trendingProducts} />
          <FeaturedCreators creators={data.featuredCreators} />
          <CustomerReviews reviews={data.recentReviews} />
        </>
      ) : null}

      <PromoBanner />
      <WhyChooseUs />
      <Newsletter />
    </main>
  )
}
