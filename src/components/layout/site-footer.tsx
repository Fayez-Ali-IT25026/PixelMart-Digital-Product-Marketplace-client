import Link from "next/link"

import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react"

import { SiteLogo } from "@/components/layout/site-logo"

type FooterColumn = {
  title: string
  links: { label: string; href: string }[]
}

const columns: FooterColumn[] = [
  {
    title: "Shop",
    links: [
      { label: "All products", href: "/products" },
      { label: "Categories", href: "/categories" },
      { label: "New arrivals", href: "/products" },
      { label: "Sale", href: "/#sale" },
      { label: "Gift cards", href: "#" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help center", href: "#" },
      { label: "Shipping & delivery", href: "#" },
      { label: "Returns", href: "#" },
      { label: "Track your order", href: "#" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Become a seller", href: "/become-seller" },
      { label: "Careers", href: "#" },
      { label: "Press", href: "#" },
      { label: "Sustainability", href: "#" },
      { label: "Affiliates", href: "#" },
    ],
  },
]

const paymentMethods = ["Visa", "Mastercard", "Amex", "PayPal", "Apple Pay"]

function InstagramIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function XIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M17.75 3h3.06l-6.69 7.65L22 21h-6.16l-4.83-6.31L5.5 21H2.43l7.16-8.18L2 3h6.32l4.36 5.77L17.75 3Zm-1.07 16.2h1.7L7.4 4.7H5.58l11.1 14.5Z" />
    </svg>
  )
}

function YoutubeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" {...props}>
      <rect x="2.5" y="6" width="19" height="12" rx="4" />
      <path d="m10.5 9.5 5 2.5-5 2.5z" fill="currentColor" stroke="none" />
    </svg>
  )
}

const socials = [
  { label: "Instagram", href: "#", Icon: InstagramIcon },
  { label: "X", href: "#", Icon: XIcon },
  { label: "YouTube", href: "#", Icon: YoutubeIcon },
]

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-ink text-paper">
      <div className="shell py-14 md:py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-8">
          <div className="max-w-sm">
            <Link href="/" aria-label="PIXELMART home">
              <SiteLogo inverse />
            </Link>
            <p className="mt-5 text-sm leading-relaxed text-paper/60">
              Premium tech and lifestyle essentials, curated to the last pixel.
              Thoughtfully selected, honestly priced, delivered fast.
            </p>
            <div className="mt-6 flex gap-2">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-full border border-white/15 text-paper/70 transition-colors hover:border-paper/40 hover:text-paper"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="text-[11px] font-semibold tracking-[0.22em] text-paper/40 uppercase">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1 text-sm text-paper/70 transition-colors hover:text-paper"
                    >
                      {link.label}
                      <ArrowUpRight className="size-3 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 grid gap-4 border-t border-white/10 pt-8 text-sm text-paper/60 sm:grid-cols-3">
          <a href="mailto:hello@pixelmart.shop" className="flex items-center gap-2 transition-colors hover:text-paper">
            <Mail className="size-4 text-paper/40" />
            hello@pixelmart.shop
          </a>
          <a href="tel:+15550104242" className="flex items-center gap-2 transition-colors hover:text-paper">
            <Phone className="size-4 text-paper/40" />
            +1 (555) 010-4242
          </a>
          <p className="flex items-center gap-2">
            <MapPin className="size-4 text-paper/40" />
            San Francisco, CA
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="shell flex flex-col items-center justify-between gap-4 py-6 text-xs text-paper/45 sm:flex-row">
          <p>© 2026 PIXELMART, Inc. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {paymentMethods.map((method) => (
              <span
                key={method}
                className="rounded-md border border-white/10 px-2 py-1 text-[10px] tracking-wide text-paper/55"
              >
                {method}
              </span>
            ))}
          </div>
          <div className="flex gap-5">
            <Link href="/privacy" className="transition-colors hover:text-paper">
              Privacy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-paper">
              Terms
            </Link>
            <Link href="#" className="transition-colors hover:text-paper">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
