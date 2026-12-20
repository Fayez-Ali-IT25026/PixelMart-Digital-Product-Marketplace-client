import Link from "next/link"

import { ArrowRight, ArrowUpRight, Headphones, Truck } from "lucide-react"

import { SearchField } from "@/components/shared/search-field"
import { StarRating } from "@/components/shared/star-rating"
import { buttonVariants } from "@/components/ui/button"
import type { ApiHomeStatistics } from "@/lib/api/home"
import type { PublicApiProduct } from "@/lib/api/client"
import { FREE_SHIPPING_THRESHOLD } from "@/lib/data/products"
import { cn, formatPrice } from "@/lib/utils"

function HeadphonesIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      className={className}
      role="img"
      aria-label="Aurora Max wireless headphones illustration"
    >
      <defs>
        <linearGradient id="hero-band" x1="56" y1="70" x2="184" y2="142" gradientUnits="userSpaceOnUse">
          <stop stopColor="#454337" />
          <stop offset="1" stopColor="#191811" />
        </linearGradient>
        <linearGradient id="hero-cup" x1="36" y1="122" x2="76" y2="188" gradientUnits="userSpaceOnUse">
          <stop stopColor="#333128" />
          <stop offset="1" stopColor="#14130d" />
        </linearGradient>
        <radialGradient id="hero-glow" cx="0.5" cy="0.5" r="0.5">
          <stop stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="120" cy="112" r="86" fill="url(#hero-glow)" />
      <circle
        cx="120"
        cy="112"
        r="86"
        stroke="#16150f"
        strokeOpacity="0.14"
        strokeWidth="1.5"
        strokeDasharray="1 7"
        strokeLinecap="round"
      />
      <circle cx="120" cy="112" r="64" stroke="#ffffff" strokeOpacity="0.5" />
      <ellipse cx="120" cy="206" rx="64" ry="10" fill="#7a4a1f" opacity="0.16" />
      <ellipse cx="120" cy="204" rx="38" ry="6" fill="#7a4a1f" opacity="0.14" />

      <path
        d="M56 142c0-72 128-72 128 0"
        stroke="url(#hero-band)"
        strokeWidth="15"
        strokeLinecap="round"
      />
      <path
        d="M56 142c0-72 128-72 128 0"
        stroke="#ffffff"
        strokeOpacity="0.16"
        strokeWidth="3"
        strokeLinecap="round"
        transform="translate(-2 -3)"
      />

      <rect x="36" y="122" width="40" height="66" rx="19" fill="url(#hero-cup)" />
      <rect x="47" y="134" width="18" height="42" rx="9" fill="#2c2a22" />
      <circle cx="56" cy="155" r="2.6" fill="#ff4a1c" />

      <rect x="164" y="122" width="40" height="66" rx="19" fill="url(#hero-cup)" />
      <rect x="175" y="134" width="18" height="42" rx="9" fill="#2c2a22" />
      <circle cx="184" cy="155" r="2.6" fill="#ff4a1c" />
    </svg>
  )
}

export function Hero({
  statistics,
  featured,
}: {
  statistics: ApiHomeStatistics | null
  featured: PublicApiProduct | null
}) {
  return (
    <section className="relative overflow-hidden">
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-48 right-[-12%] size-[38rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,106,54,0.18),transparent_65%)]" />
        <div className="absolute bottom-[-24%] left-[-12%] size-[32rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(221,255,107,0.22),transparent_65%)]" />
        <div className="absolute inset-0 bg-dots opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_72%)]" />
      </div>

      <div className="shell relative grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-24">
        {/* Copy */}
        <div className="animate-fade-up motion-reduce:animate-none">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-border bg-card/70 py-1.5 pr-4 pl-3 text-xs font-medium text-muted-foreground backdrop-blur">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-brand" />
            </span>
            New season drop — SS26
          </span>

          <h1 className="mt-6 font-heading text-[3.25rem] leading-[0.95] font-semibold tracking-[-0.045em] text-ink sm:text-6xl lg:text-7xl">
            The good stuff,
            <br />
            curated to the
            <br />
            <span className="font-display text-[0.98em] font-normal tracking-[-0.02em] italic">
              last pixel.
            </span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
            PIXELMART brings together the tech and lifestyle pieces worth owning
            — thoughtfully selected, honestly priced, and delivered fast.
          </p>

          {/* Same search component as the navbar - results open on /products. */}
          <div className="mt-7 max-w-md">
            <SearchField className="h-12 w-full bg-card text-sm shadow-sm" />
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="#products"
              className={cn(
                buttonVariants({ size: "lg" }),
                "group h-12 rounded-full px-7 text-[15px]"
              )}
            >
              Shop now
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="#categories"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "group h-12 rounded-full border-border bg-card/50 px-7 text-[15px] backdrop-blur"
              )}
            >
              Explore products
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
            <div>
              <div className="flex items-center gap-2">
                <StarRating rating={statistics?.averageRating ?? 0} size="md" />
                <span className="text-sm font-semibold text-ink">
                  {statistics ? statistics.averageRating.toFixed(1) : "…"}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                {statistics ? `from ${statistics.reviews} reviews` : "loading reviews…"}
              </p>
            </div>
            <div className="hidden h-9 w-px bg-border sm:block" />
            <div>
              <p className="text-sm font-semibold text-ink">
                {statistics ? `${statistics.sellers} creators` : "…"}
              </p>
              <p className="mt-1.5 text-xs text-muted-foreground">curated by our editors</p>
            </div>
            <div className="hidden h-9 w-px bg-border sm:block" />
            <div>
              <p className="text-sm font-semibold text-ink">2–4 day delivery</p>
              <p className="mt-1.5 text-xs text-muted-foreground">
                free over {formatPrice(FREE_SHIPPING_THRESHOLD)}
              </p>
            </div>
          </div>
        </div>

        {/* Visual */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div
            aria-hidden
            className="absolute -inset-4 rounded-[3rem] bg-linear-to-tr from-brand/15 via-transparent to-volt/30 blur-2xl"
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2.25rem] border border-white/50 bg-[linear-gradient(160deg,#f4e7d4_0%,#eedabd_45%,#dfbd92_100%)] shadow-[0_30px_80px_-32px_rgba(80,50,20,0.4)] sm:rounded-[2.75rem]">
            <div className="absolute inset-0 bg-grid opacity-40" />
            <div className="absolute inset-x-8 top-16 bottom-28 flex items-center justify-center sm:inset-x-12">
              <HeadphonesIllustration className="h-full w-auto max-w-full" />
            </div>

            {/* Floating: shipping */}
            <div className="animate-float absolute top-5 left-4 flex items-center gap-2.5 rounded-2xl bg-white/80 py-2 pr-4 pl-2.5 shadow-lg shadow-ink/5 backdrop-blur-md motion-reduce:animate-none sm:top-6 sm:left-6">
              <span className="flex size-8 items-center justify-center rounded-full bg-ink text-paper">
                <Truck className="size-4" />
              </span>
              <div>
                <p className="text-[11px] leading-tight font-semibold text-ink">
                  Free 2-day shipping
                </p>
                <p className="mt-0.5 text-[10px] text-muted-foreground">
                  on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}
                </p>
              </div>
            </div>

            {/* Floating: rating */}
            <div className="animate-float-slow absolute top-6 right-4 rounded-full bg-ink/90 px-3.5 py-2 text-[11px] font-medium text-paper backdrop-blur-md motion-reduce:animate-none sm:right-6">
              <span className="text-volt">★</span> Editor&apos;s pick
              {statistics ? ` · ${statistics.averageRating.toFixed(1)}` : ""}
            </div>

            {/* Floating: mini product card */}
            {featured ? (
              <Link
                href={`/products/${featured.id}`}
                className="absolute right-4 bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-white/85 p-3 shadow-xl shadow-ink/10 backdrop-blur-md transition-colors hover:bg-white sm:right-auto sm:bottom-6 sm:left-6 sm:w-72"
              >
                <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#efdcc0]">
                  {featured.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
                    <img src={featured.images[0]} alt="" className="size-full object-cover" />
                  ) : (
                    <Headphones className="size-5 text-ink" strokeWidth={1.5} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-ink">{featured.name}</p>
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {featured.category}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold text-ink">
                    {formatPrice(featured.discountPrice ?? featured.price)}
                  </p>
                  {featured.discountPrice ? (
                    <p className="text-[10px] text-muted-foreground line-through">
                      {formatPrice(featured.price)}
                    </p>
                  ) : null}
                </div>
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
