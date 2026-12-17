import Link from "next/link"

import { ArrowRight, Percent, Sparkles } from "lucide-react"

import { ProductArt } from "@/components/features/storefront/product-art"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function PromoBanner() {
  return (
    <section id="sale" className="shell scroll-mt-24 py-8 md:py-12">
      <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-paper sm:px-10 md:py-20 lg:px-16">
        {/* Glow + texture */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -right-16 size-96 rounded-full bg-brand/35 blur-3xl" />
          <div className="absolute -bottom-32 -left-16 size-80 rounded-full bg-volt/15 blur-3xl" />
          <div className="absolute inset-0 bg-grid opacity-[0.08] invert" />
        </div>

        <div className="relative grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium tracking-[0.16em] uppercase backdrop-blur">
              <Percent className="size-3.5 text-volt" />
              Mid-season sale
            </span>

            <h2 className="mt-6 max-w-lg font-heading text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl md:text-6xl md:leading-[0.98]">
              Up to{" "}
              <span className="font-display font-normal text-volt italic">40% off</span>{" "}
              the essentials.
            </h2>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-paper/60 sm:text-base">
              Audio, wearables and desk gear from the brands you love — marked
              down for one week only. No code needed at checkout.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                href="#products"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "group h-11 rounded-full bg-paper px-6 text-sm text-ink hover:bg-paper/90"
                )}
              >
                Shop the sale
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <div className="flex items-center gap-2 text-xs text-paper/60">
                <span>Use code</span>
                <span className="rounded-lg border border-dashed border-white/25 px-2.5 py-1 font-mono text-[11px] tracking-[0.18em] text-paper">
                  PIXEL40
                </span>
              </div>
            </div>

            <p className="mt-5 text-[11px] text-paper/40">
              Ends Sunday · While stocks last · Selected items only
            </p>
          </div>

          {/* Collage */}
          <div className="relative mx-auto hidden h-64 w-full max-w-sm sm:block lg:h-72">
            <div className="absolute top-4 left-0 w-52 rotate-[-6deg] overflow-hidden rounded-3xl shadow-2xl shadow-black/40 transition-transform duration-500 hover:rotate-0">
              <ProductArt glyph="headphones" tone="sand" className="aspect-square" />
            </div>
            <div className="absolute right-2 bottom-0 w-44 rotate-[5deg] overflow-hidden rounded-3xl shadow-2xl shadow-black/40 transition-transform duration-500 hover:rotate-0">
              <ProductArt glyph="watch" tone="sage" className="aspect-square" />
            </div>
            <div className="absolute top-0 right-0 flex size-20 rotate-6 flex-col items-center justify-center rounded-full bg-volt text-ink shadow-xl">
              <span className="text-lg leading-none font-semibold">−40%</span>
              <span className="mt-1 text-[9px] font-medium tracking-[0.12em] uppercase">
                this week
              </span>
            </div>
            <Sparkles className="absolute bottom-8 left-1 size-5 text-paper/30" />
          </div>
        </div>
      </div>
    </section>
  )
}
