import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Terms & Conditions - PIXELMART",
  description: "The rules for buying and selling on PIXELMART.",
}

const sections = [
  {
    title: "Acceptance",
    body: "By creating an account or using PIXELMART you agree to these terms. If you do not agree, do not use the marketplace.",
  },
  {
    title: "Accounts",
    body: "You are responsible for your account credentials and for the information you publish. Keep your profile accurate and do not share your account. Accounts that break these terms may be blocked.",
  },
  {
    title: "Buying digital products",
    body: "Digital products are licensed, not resold, unless a listing says otherwise. Prices, discounts and availability are shown before payment and recalculated at checkout. Payments are processed by Stripe; PIXELMART never stores your card details. Access to a purchased file is granted through your dashboard.",
  },
  {
    title: "Selling on PIXELMART",
    body: "Sellers must apply and be approved by an administrator before listing products. You must own or have the rights to everything you sell. Listings are reviewed before they appear publicly, and a 10% platform commission applies to paid sales. PIXELMART may remove or archive listings that violate these terms.",
  },
  {
    title: "Reviews",
    body: "Only verified purchasers may review a product. Reviews must be honest and respectful; abusive or misleading reviews can be removed by moderators.",
  },
  {
    title: "Prohibited conduct",
    body: "No fraud, malware, stolen or infringing content, harassment, attempt to bypass payment or approval flows, or misuse of another person's data.",
  },
  {
    title: "Intellectual property",
    body: "Creators keep ownership of their work and grant PIXELMART the licence needed to display and deliver it. The PIXELMART name, logo and site design belong to PIXELMART.",
  },
  {
    title: "Liability",
    body: "The marketplace is provided as is. To the extent permitted by law, PIXELMART is not liable for indirect losses arising from use of the platform or third-party payment services.",
  },
  {
    title: "Changes",
    body: "We may update these terms; the latest version is always published on this page. Continued use after a change means you accept it.",
  },
]

export default function TermsPage() {
  return (
    <main id="main" className="flex-1">
      <div className="shell max-w-3xl py-12 md:py-20">
        <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
          <span className="h-px w-6 bg-brand" />
          Legal
        </p>
        <h1 className="mt-4 font-heading text-4xl font-semibold tracking-[-0.035em] text-ink sm:text-5xl">
          Terms &amp; <span className="font-display font-normal italic">Conditions</span>
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          The rules for using the PIXELMART marketplace.
        </p>

        <div className="mt-10 flex flex-col gap-8">
          {sections.map((section, index) => (
            <section key={section.title}>
              <h2 className="font-heading text-xl font-semibold tracking-tight text-ink">
                {index + 1}. {section.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {section.body}
              </p>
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
