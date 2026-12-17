import { BrandMarquee } from "@/components/features/storefront/brand-marquee"
import { CategoriesSection } from "@/components/features/storefront/categories-section"
import { FeaturedProducts } from "@/components/features/storefront/featured-products"
import { Hero } from "@/components/features/storefront/hero"
import { Newsletter } from "@/components/features/storefront/newsletter"
import { PromoBanner } from "@/components/features/storefront/promo-banner"
import { WhyChooseUs } from "@/components/features/storefront/why-choose-us"
import { products } from "@/lib/data/products"

export default function Home() {
  return (
    <main id="main" className="flex-1">
      <Hero />
      <BrandMarquee />
      <CategoriesSection />
      <FeaturedProducts products={products} />
      <PromoBanner />
      <WhyChooseUs />
      <Newsletter />
    </main>
  )
}
