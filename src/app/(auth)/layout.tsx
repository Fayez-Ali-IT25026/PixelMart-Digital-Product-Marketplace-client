import type { ReactNode } from "react"

import { RotateCcw, ShieldCheck, Sparkles, Truck } from "lucide-react"

import { ProductArt } from "@/components/features/storefront/product-art"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { FREE_SHIPPING_THRESHOLD } from "@/lib/data/products"
import { formatPrice } from "@/lib/utils"

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
      <div className="shell py-10 md:py-16">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-border bg-card shadow-[0_30px_80px_-45px_rgba(80,50,20,0.35)] lg:grid-cols-[1fr_0.85fr]">
          <div className="px-5 py-8 sm:px-10 sm:py-12 lg:px-12">{children}</div>

          {/* Brand panel */}
          <aside className="relative hidden overflow-hidden bg-ink p-10 text-paper lg:flex lg:flex-col lg:justify-between">
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <div className="absolute -top-24 -right-16 size-72 rounded-full bg-brand/30 blur-3xl" />
              <div className="absolute -bottom-24 -left-12 size-64 rounded-full bg-volt/15 blur-3xl" />
              <div className="absolute inset-0 bg-grid opacity-[0.08] invert" />
            </div>

            <div className="relative">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[10px] font-medium tracking-[0.18em] uppercase backdrop-blur">
                <Sparkles className="size-3 text-volt" />
                PIXELMART members
              </span>
            </div>

            <div className="relative">
              <div className="mx-auto w-52 rotate-[-4deg] overflow-hidden rounded-3xl shadow-2xl shadow-black/40 transition-transform duration-500 hover:rotate-0">
                <ProductArt glyph="headphones" tone="sand" className="aspect-square" />
              </div>
              <h2 className="mt-10 font-heading text-3xl font-semibold tracking-[-0.03em] text-balance">
                The good stuff,{" "}
                <span className="font-display font-normal text-volt italic">curated</span> for
                you.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-paper/60">
                One account for buying and selling across PIXELMART.
              </p>
            </div>

            <ul className="relative mt-10 grid gap-3 text-sm text-paper/70">
              <li className="flex items-center gap-3">
                <Truck className="size-4 shrink-0 text-volt" />
                Free express shipping over {formatPrice(FREE_SHIPPING_THRESHOLD)}
              </li>
              <li className="flex items-center gap-3">
                <ShieldCheck className="size-4 shrink-0 text-volt" />
                Secure payments & buyer protection
              </li>
              <li className="flex items-center gap-3">
                <RotateCcw className="size-4 shrink-0 text-volt" />
                30-day easy returns
              </li>
            </ul>
          </aside>
        </div>
      </div>
      </main>
      <SiteFooter />
    </>
  )
}
