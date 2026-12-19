import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Privacy Policy - PIXELMART",
  description: "How PIXELMART collects, uses and protects your information.",
}

const sections = [
  {
    title: "Information we collect",
    body: [
      "Account information you provide: your name, email address, profile image, phone number and bio.",
      "Activity on the platform: products you buy or sell, cart and wishlist contents, reviews, seller applications and messages you send us.",
      "Payment metadata from our payment provider (Stripe): transaction identifiers, amount, currency and payment status. Card numbers, CVC codes and banking credentials are handled by Stripe and never stored by PIXELMART.",
    ],
  },
  {
    title: "How we use it",
    body: [
      "To run your account, deliver purchases, process payments and show your seller profile.",
      "To moderate products and reviews, prevent fraud and abuse, and keep the marketplace safe.",
      "To respond to support requests and contact messages.",
    ],
  },
  {
    title: "Cookies and sessions",
    body: [
      "We use a session cookie from our authentication provider to keep you signed in. We do not use advertising trackers.",
    ],
  },
  {
    title: "Sharing",
    body: [
      "We do not sell your personal information. Payment details are shared with Stripe solely to process payments. Public seller profiles show only the fields a seller chooses to publish (name, image, bio and public contact information) - never your email or phone number.",
    ],
  },
  {
    title: "Retention",
    body: [
      "Account and order records are kept while your account exists and as required for legal and accounting purposes. Moderation records are retained for auditing.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "You can update your profile information from your dashboard. To request deletion of your account or a copy of your data, contact us.",
    ],
  },
  {
    title: "Contact",
    body: ["Questions about this policy? Use the contact page or email hello@pixelmart.shop."],
  },
]

export default function PrivacyPage() {
  return (
    <main id="main" className="flex-1">
      <div className="shell max-w-3xl py-12 md:py-20">
        <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
          <span className="h-px w-6 bg-brand" />
          Legal
        </p>
        <h1 className="mt-4 font-heading text-4xl font-semibold tracking-[-0.035em] text-ink sm:text-5xl">
          Privacy <span className="font-display font-normal italic">Policy</span>
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          How PIXELMART collects, uses and protects your information.
        </p>

        <div className="mt-10 flex flex-col gap-8">
          {sections.map((section, index) => (
            <section key={section.title}>
              <h2 className="font-heading text-xl font-semibold tracking-tight text-ink">
                {index + 1}. {section.title}
              </h2>
              <div className="mt-2 flex flex-col gap-2">
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="text-sm leading-relaxed text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <p className="mt-12 border-t pt-6 text-xs text-muted-foreground">
          Last updated: December 2026
        </p>
      </div>
    </main>
  )
}
