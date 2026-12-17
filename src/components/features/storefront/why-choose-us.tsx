import { Headset, RotateCcw, ShieldCheck, Truck, type LucideIcon } from "lucide-react"

import { SectionHeading } from "@/components/shared/section-heading"
import { FREE_SHIPPING_THRESHOLD } from "@/lib/data/products"
import { formatPrice } from "@/lib/utils"

const benefits: {
  title: string
  description: string
  icon: LucideIcon
}[] = [
  {
    title: "Free Shipping",
    description: `Free express delivery on every order over ${formatPrice(FREE_SHIPPING_THRESHOLD)}, at your door in 2–4 days.`,
    icon: Truck,
  },
  {
    title: "Secure Payment",
    description: "Encrypted checkout with buyer protection on every single order.",
    icon: ShieldCheck,
  },
  {
    title: "Easy Returns",
    description: "Changed your mind? Return anything within 30 days, no questions asked.",
    icon: RotateCcw,
  },
  {
    title: "24/7 Support",
    description: "Real humans on chat and email, around the clock, every day of the year.",
    icon: Headset,
  },
]

export function WhyChooseUs() {
  return (
    <section id="about" className="shell scroll-mt-24 py-16 md:py-24">
      <SectionHeading
        eyebrow="Why PIXELMART"
        title={
          <>
            Built around{" "}
            <span className="font-display font-normal italic">you</span>
          </>
        }
        description="We obsess over the details so you don't have to. Here's what comes standard with every order."
      />

      <div className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map((benefit, index) => {
          const Icon = benefit.icon
          return (
            <div
              key={benefit.title}
              className="group relative bg-background p-6 transition-colors duration-300 hover:bg-card md:p-8"
            >
              <span className="text-[11px] font-medium tracking-[0.22em] text-muted-foreground/50">
                0{index + 1}
              </span>
              <Icon
                className="mt-8 size-6 text-ink transition-all duration-300 group-hover:-translate-y-0.5 group-hover:text-brand"
                strokeWidth={1.5}
              />
              <h3 className="mt-4 font-heading text-base font-medium text-ink">
                {benefit.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {benefit.description}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
