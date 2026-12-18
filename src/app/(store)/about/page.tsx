import type { Metadata } from "next"
import Link from "next/link"

import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Code2,
  Component,
  Image as ImageIcon,
  LayoutTemplate,
  Package,
  Palette,
  PenTool,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  Users,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "About - PIXELMART",
  description:
    "PIXELMART is a multi-vendor marketplace for digital products, connecting creators with customers.",
}

const offerings: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: "Website templates",
    description: "Ready-to-launch layouts for stores, portfolios and landing pages.",
    icon: LayoutTemplate,
  },
  {
    title: "UI kits",
    description: "Design systems and component libraries ready to customize.",
    icon: Component,
  },
  {
    title: "Source code",
    description: "Starter projects, scripts and production-ready snippets.",
    icon: Code2,
  },
  {
    title: "Graphics",
    description: "Social kits, mockups, textures and brand assets.",
    icon: Palette,
  },
  {
    title: "Illustrations",
    description: "Original artwork and icon sets for any project.",
    icon: PenTool,
  },
  {
    title: "E-books",
    description: "Guides, handbooks and learning material from experts.",
    icon: BookOpen,
  },
  {
    title: "Digital assets",
    description: "Fonts, presets, audio packs and everything in between.",
    icon: Package,
  },
]

const benefits: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: "Secure purchases",
    description: "Payments are processed by Stripe and verified before delivery.",
    icon: ShieldCheck,
  },
  {
    title: "Instant downloads",
    description: "Access your files right away from your buyer dashboard.",
    icon: Zap,
  },
  {
    title: "Quality products",
    description: "Every listing is reviewed by our team before it goes live.",
    icon: BadgeCheck,
  },
  {
    title: "Creator-friendly tools",
    description: "Sellers get a dashboard for products, sales and earnings.",
    icon: Wrench,
  },
]

export default function AboutPage() {
  return (
    <main id="main" className="flex-1">
      <div className="shell py-12 md:py-20">
        {/* Hero */}
        <section className="max-w-3xl animate-fade-up motion-reduce:animate-none">
          <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
            <span className="h-px w-6 bg-brand" />
            About PIXELMART
          </p>
          <h1 className="mt-4 font-heading text-4xl leading-[1.05] font-semibold tracking-[-0.04em] text-ink sm:text-5xl md:text-6xl">
            Digital goods, made by people,{" "}
            <span className="font-display font-normal italic">curated to the last pixel.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
            PIXELMART is a multi-vendor marketplace for digital products. We bring
            independent creators and customers together in one place - from website
            templates and UI kits to source code, graphics and e-books.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/products" className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-full px-7 text-[15px]")}>
              Explore products
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/dashboard/buyer/become-seller"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-12 rounded-full px-7 text-[15px]"
              )}
            >
              Become a seller
            </Link>
          </div>
        </section>

        {/* About + Mission */}
        <section className="mt-16 grid gap-3 sm:gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-ink text-paper">
              <Store className="size-5" strokeWidth={1.5} />
            </span>
            <h2 className="mt-5 font-heading text-2xl font-semibold tracking-tight text-ink">
              About PixelMart
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              We are a marketplace built around digital creators. Sellers publish
              their work, our team reviews every listing, and buyers get a trusted
              place to find assets they can use immediately.
            </p>
          </div>

          <div className="rounded-3xl border border-border/70 bg-card p-6 sm:p-8">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <Target className="size-5" strokeWidth={1.5} />
            </span>
            <h2 className="mt-5 font-heading text-2xl font-semibold tracking-tight text-ink">
              Our mission
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              To connect digital creators with the people who need their work. We
              keep the marketplace safe, the checkout simple and the tools fair, so
              creators can focus on making great things.
            </p>
          </div>
        </section>

        {/* What we offer */}
        <section className="mt-16" aria-labelledby="offerings">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-brand" />
            <h2
              id="offerings"
              className="text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase"
            >
              What we offer
            </h2>
          </div>
          <h3 className="mt-3 max-w-xl font-heading text-3xl font-semibold tracking-[-0.035em] text-ink sm:text-4xl">
            One marketplace for every kind of digital asset.
          </h3>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {offerings.map((offering) => {
              const Icon = offering.icon
              return (
                <div
                  key={offering.title}
                  className="group rounded-3xl border border-border/70 bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/5"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-ink transition-colors group-hover:bg-ink group-hover:text-paper">
                    <Icon className="size-4" strokeWidth={1.5} />
                  </span>
                  <h4 className="mt-4 font-heading text-base font-medium text-ink">
                    {offering.title}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {offering.description}
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        {/* Why choose us */}
        <section className="mt-16" aria-labelledby="why-pixelmart">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-brand" />
            <h2
              id="why-pixelmart"
              className="text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase"
            >
              Why choose PIXELMART
            </h2>
          </div>

          <div className="mt-6 grid gap-px overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon
              return (
                <div key={benefit.title} className="group bg-background p-6 transition-colors hover:bg-card md:p-8">
                  <span className="text-[11px] font-medium tracking-[0.22em] text-muted-foreground/50">
                    0{index + 1}
                  </span>
                  <Icon className="mt-8 size-6 text-ink transition-all duration-300 group-hover:-translate-y-0.5 group-hover:text-brand" strokeWidth={1.5} />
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

        {/* For creators */}
        <section className="mt-16 overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-paper sm:px-10 md:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] text-paper/40 uppercase">
                For creators
              </p>
              <h2 className="mt-4 font-heading text-3xl font-semibold tracking-[-0.035em] text-balance sm:text-4xl">
                Turn your craft into a{" "}
                <span className="font-display font-normal text-volt italic">storefront.</span>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-paper/60 sm:text-base">
                Apply to become a seller, publish your digital products and manage
                everything from your dashboard. Our team reviews each listing so
                buyers know what they are getting.
              </p>

              <ul className="mt-6 grid gap-3 text-sm text-paper/70">
                <li className="flex items-center gap-3">
                  <Users className="size-4 shrink-0 text-volt" />
                  Join a marketplace built for independent creators
                </li>
                <li className="flex items-center gap-3">
                  <Zap className="size-4 shrink-0 text-volt" />
                  Track sales, earnings and reviews in one place
                </li>
                <li className="flex items-center gap-3">
                  <ShieldCheck className="size-4 shrink-0 text-volt" />
                  Secure payments handled by Stripe
                </li>
              </ul>
            </div>

            <div className="mx-auto flex w-full max-w-sm flex-col items-center gap-4 rounded-3xl border border-white/10 bg-white/5 p-8 text-center backdrop-blur">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-volt text-ink">
                <Store className="size-6" strokeWidth={1.6} />
              </span>
              <p className="font-heading text-xl font-semibold">Ready to open your store?</p>
              <p className="text-sm leading-relaxed text-paper/60">
                Submit a seller application and start listing your work.
              </p>
              <Link
                href="/dashboard/buyer/become-seller"
                className={cn(buttonVariants({ className: "mt-2 h-11 w-full rounded-full bg-paper text-ink hover:bg-paper/90" }))}
              >
                Become a seller
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mt-16 flex flex-col items-center gap-4 rounded-[2rem] border border-border bg-card px-6 py-12 text-center sm:px-10 md:py-16">
          <ImageIcon className="size-5 text-brand/60" />
          <h2 className="max-w-xl font-heading text-3xl font-semibold tracking-[-0.035em] text-balance text-ink sm:text-4xl">
            Find your next favorite asset.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Browse approved products from creators across the marketplace.
          </p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <Link href="/products" className={cn(buttonVariants({ className: "h-11 rounded-full px-6" }))}>
              Explore products
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/categories"
              className={cn(buttonVariants({ variant: "outline", className: "h-11 rounded-full px-6" }))}
            >
              Browse categories
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
