import Link from "next/link"

import { ArrowUpRight, Store } from "lucide-react"

import { SectionHeading } from "@/components/shared/section-heading"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { ApiHomeCreator } from "@/lib/api/home"
import { getInitials } from "@/lib/utils"

export function FeaturedCreators({ creators }: { creators: ApiHomeCreator[] }) {
  return (
    <section id="creators" className="shell scroll-mt-24 py-16 md:py-24">
      <SectionHeading
        eyebrow="Featured creators"
        title={
          <>
            Meet the <span className="font-display font-normal italic">makers</span>
          </>
        }
        description="Independent sellers building the PIXELMART catalogue, ranked by their approved products."
      />

      {creators.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-2 rounded-3xl border border-dashed border-border px-6 py-14 text-center">
          <Store className="size-7 text-muted-foreground/60" />
          <p className="text-sm font-medium text-ink">No creators yet</p>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            Seller profiles appear here once they have approved products.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {creators.map((creator) => (
            <Link
              key={creator.id}
              href={`/sellers/${creator.id}`}
              className="group flex items-center gap-4 rounded-3xl border border-border/70 bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/5"
            >
              <Avatar className="size-12">
                {creator.image ? <AvatarImage src={creator.image} alt="" /> : null}
                <AvatarFallback className="bg-ink text-sm font-semibold text-paper">
                  {getInitials(creator.name)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink">{creator.name}</p>
                <p className="text-xs text-muted-foreground">
                  {creator.productCount} approved product
                  {creator.productCount === 1 ? "" : "s"}
                </p>
              </div>

              <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
