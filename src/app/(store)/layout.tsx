import { Suspense, type ReactNode } from "react"

import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"

/** Matches the header's real height so nothing jumps when it streams in. */
function SiteHeaderFallback() {
  return (
    <div aria-hidden>
      <div className="h-9 bg-ink" />
      <div className="h-16 border-b border-border/70 bg-background/85 md:h-[4.5rem]" />
    </div>
  )
}

/** Storefront chrome for the public shopping pages. */
export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {/* SiteHeader reads usePathname(), which is runtime URL data on dynamic
          routes and therefore needs a Suspense boundary in Cache Components. */}
      <Suspense fallback={<SiteHeaderFallback />}>
        <SiteHeader />
      </Suspense>
      {children}
      <SiteFooter />
    </>
  )
}
