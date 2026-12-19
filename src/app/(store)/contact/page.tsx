import type { Metadata } from "next"

import { Clock3, Mail, MessageSquare } from "lucide-react"

import { ContactForm } from "@/components/features/storefront/contact/contact-form"

export const metadata: Metadata = {
  title: "Contact - PIXELMART",
  description: "Get in touch with the PIXELMART team.",
}

export default function ContactPage() {
  return (
    <main id="main" className="flex-1">
      <div className="shell py-12 md:py-20">
        <header className="max-w-2xl">
          <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
            <span className="h-px w-6 bg-brand" />
            Contact
          </p>
          <h1 className="mt-4 font-heading text-4xl font-semibold tracking-[-0.035em] text-ink sm:text-5xl">
            Let&apos;s <span className="font-display font-normal italic">talk</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Questions about an order, a seller application or the marketplace in
            general? Send us a message.
          </p>
        </header>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_360px] lg:gap-10">
          <ContactForm />

          <aside className="flex h-fit flex-col gap-3">
            <div className="flex items-start gap-3 rounded-2xl border border-border/70 bg-card p-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-ink/5 text-ink">
                <Mail className="size-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-ink">Email</p>
                <a href="mailto:hello@pixelmart.shop" className="text-xs text-muted-foreground hover:text-ink">
                  hello@pixelmart.shop
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-border/70 bg-card p-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-ink/5 text-ink">
                <Clock3 className="size-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-ink">Response time</p>
                <p className="text-xs text-muted-foreground">
                  Usually within two business days.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-border/70 bg-card p-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-ink/5 text-ink">
                <MessageSquare className="size-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-ink">Seller support</p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Already a seller? Include your store name and order or product
                  id so we can help faster.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
