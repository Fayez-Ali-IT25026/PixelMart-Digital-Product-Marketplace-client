import { Sparkles } from "lucide-react"

const brands = ["Nova", "Aria", "Kova", "Lumen", "Orbit", "Tactile", "Sage", "Halo"]

export function BrandMarquee() {
  return (
    <section
      className="border-y border-border/70 bg-card/40 py-5"
      aria-label="Featured brands"
    >
      <div className="relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <div className="animate-marquee flex w-max motion-reduce:animate-none">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="flex items-center"
              aria-hidden={copy === 1}
            >
              {brands.map((brand) => (
                <span
                  key={brand}
                  className="mx-7 flex items-center gap-7 text-sm font-semibold tracking-[0.3em] text-muted-foreground/60 uppercase sm:mx-9 sm:gap-9"
                >
                  {brand}
                  <Sparkles className="size-3 text-muted-foreground/30" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
