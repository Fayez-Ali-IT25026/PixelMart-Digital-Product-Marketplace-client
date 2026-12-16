import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"

import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { StoreProvider } from "@/components/store-provider"
import { Toaster } from "@/components/ui/toast"
import { FREE_SHIPPING_THRESHOLD } from "@/lib/products"
import { formatPrice } from "@/lib/utils"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "PIXELMART — Premium tech & lifestyle, curated to the last pixel",
  description: `PIXELMART curates premium tech and lifestyle essentials: audio, wearables, cameras, desk gear and more. Free shipping over ${formatPrice(FREE_SHIPPING_THRESHOLD)}, 30-day returns.`,
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Toaster>
          <StoreProvider>
            <a
              href="#main"
              className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-sm text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
            >
              Skip to content
            </a>
            <SiteHeader />
            {children}
            <SiteFooter />
          </StoreProvider>
        </Toaster>
      </body>
    </html>
  )
}
