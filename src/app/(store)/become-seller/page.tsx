import type { Metadata } from "next"
import Link from "next/link"

import {
  ArrowRight,
  BadgeCheck,
  ClipboardCheck,
  Rocket,
  ShieldCheck,
  Store,
  Wallet,
} from "lucide-react"

import { SellerApplicationGate } from "@/components/features/seller-application/seller-application-gate"
import { MotionReveal } from "@/components/shared/motion-reveal"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Become a Seller - PIXELMART",
  description:
    "Apply to sell your digital products on PIXELMART and manage your store from one dashboard.",
}

const steps = [
  {
    title: "Apply",
    description: "Tell us about your store and the products you plan to sell.",
    icon: ClipboardCheck,
  },
  {
    title: "Admin review",
    description: "Our team reviews your application before you can list products.",
    icon: BadgeCheck,
  },
  {
    title: "Start selling",
    description: "Once approved, your account becomes a seller account automatically.",
    icon: Rocket,
  },
]

const benefits = [
  {
    title: "Keep 90% of every sale",
    description: "A flat 10% platform commission - no hidden fees.",
    icon: Wallet,
  },
  {
    title: "Secure payments",
    description: "Checkout and card handling are managed by Stripe.",
    icon: ShieldCheck,
  },
  {
    title: "Seller tools",
    description: "Track products, sales, earnings and customer reviews in one place.",
    icon: Store,
  },
]

export default function BecomeSellerPage() {
  return (
    <main id="main" className="flex-1">
      <div className="shell py-12 md:py-20">
        <MotionReveal className="max-w-3xl">
          <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
            <span className="h-px w-6 bg-brand" />
            Sell on PIXELMART
          </p>
          <h1 className="mt-4 font-heading text-4xl leading-[1.05] font-semibold tracking-[-0.04em] text-ink sm:text-5xl md:text-6xl">
            Turn your craft into a{" "}
            <span className="font-display font-normal italic">storefront.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Join independent creators selling templates, UI kits, source code,
            graphics, e-books and more. Apply once, get reviewed by our team, and
            manage everything from your seller dashboard.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="#apply"
              className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-full px-7 text-[15px]")}
            >
              Apply to sell
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/products"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-12 rounded-full px-7 text-[15px]"
              )}
            >
              Explore products
            </Link>
          </div>
        </MotionReveal>

        <MotionReveal delay={0.05} className="mt-14">
          <h2 className="text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
            How it works
          </h2>
          <div className="mt-5 grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <div key={step.title} className="bg-background p-6 md:p-8">
                  <span className="text-[11px] font-medium tracking-[0.22em] text-muted-foreground/50">
                    0{index + 1}
                  </span>
                  <Icon className="mt-8 size-6 text-ink" strokeWidth={1.5} />
                  <h3 className="mt-4 font-heading text-base font-medium text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              )
            })}
          </div>
        </MotionReveal>

        <MotionReveal delay={0.05} className="mt-14">
          <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon
              return (
                <div
                  key={benefit.title}
                  className="rounded-3xl border border-border/70 bg-card p-5"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-ink/5 text-ink">
                    <Icon className="size-4" strokeWidth={1.5} />
                  </span>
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
        </MotionReveal>

        <MotionReveal delay={0.05} className="mt-14 scroll-mt-24" id="apply">
          <div className="mx-auto max-w-2xl">
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">
              Seller application
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Sign in as a buyer to apply. Admins review every application.
            </p>

            <div className="mt-5">
              <SellerApplicationGate />
            </div>
          </div>
        </MotionReveal>
      </div>
    </main>
  )
}
