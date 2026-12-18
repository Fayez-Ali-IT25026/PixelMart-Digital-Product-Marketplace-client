import { Package, Trophy } from "lucide-react"

import type { ApiBestSellingProduct } from "@/lib/api/client"
import { formatPrice } from "@/lib/utils"

export function BestSellingProducts({ products }: { products: ApiBestSellingProduct[] }) {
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
          <p className="mt-0.5 text-xs text-muted-foreground">
            Ranked by units sold
          </p>
        </div>
        <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
          Top {products.length}
        </span>
      </header>

      {products.length === 0 ? (
        <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-10 text-center text-muted-foreground">
          <Trophy className="size-5 opacity-60" />
          <p className="text-sm font-medium text-ink/70">No sales yet</p>
          <p className="max-w-56 text-xs leading-relaxed">
            Your best-selling products appear here once buyers start purchasing.
          </p>
        </div>
      ) : (
        <ul className="mt-3 flex flex-1 flex-col divide-y divide-border/70">
          {products.map((product, index) => (
            <li key={product.productId} className="flex items-center gap-3 py-3 last:pb-0">
              <span className="w-4 shrink-0 text-xs font-medium text-muted-foreground/70">
                {index + 1}
              </span>

              <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
                {product.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- arbitrary seller image URL
                  <img src={product.image} alt="" className="size-full object-cover" />
                ) : (
                  <Package className="size-5 text-muted-foreground" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{product.name}</p>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="font-medium text-ink">
                    {formatPrice(product.revenue)}
                  </span>
                  <span aria-hidden>·</span>
                  <span>{product.sold} sold</span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
