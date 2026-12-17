import { Star } from "lucide-react"

import { artTones, glyphIcons } from "@/components/features/storefront/product-art"
import type { BestSeller } from "@/lib/data/seller-overview-data"
import { formatPrice } from "@/lib/utils"

export function BestSellingProducts({ products }: { products: BestSeller[] }) {
  return (
    <section
      className="flex flex-col rounded-2xl border border-border/70 bg-card p-5 sm:p-6"
      aria-label="Best-selling products"
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-base font-semibold tracking-tight text-ink">
            Best-selling products
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Top performers this year</p>
        </div>
        <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
          Top {products.length}
        </span>
      </header>

      <ul className="mt-3 flex flex-1 flex-col divide-y divide-border/70">
        {products.map((product, index) => {
          const Icon = glyphIcons[product.glyph]
          return (
            <li key={product.id} className="flex items-center gap-3 py-3 last:pb-0">
              <span className="w-4 shrink-0 text-xs font-medium text-muted-foreground/70">
                {index + 1}
              </span>
              <span
                className="flex size-11 shrink-0 items-center justify-center rounded-xl"
                style={{ background: artTones[product.tone].background }}
                aria-hidden
              >
                <Icon className="size-5 text-ink/70" strokeWidth={1.4} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{product.name}</p>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="font-medium text-ink">{formatPrice(product.price)}</span>
                  <span aria-hidden>·</span>
                  <span>{product.totalSales} sold</span>
                </div>
              </div>
              <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-ink">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                {product.rating}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
