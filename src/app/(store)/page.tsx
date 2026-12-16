import { BrandMarquee } from "@/components/brand-marquee"
import { CategoriesSection } from "@/components/categories-section"
import { FeaturedProducts } from "@/components/featured-products"
import { Hero } from "@/components/hero"
import { Newsletter } from "@/components/newsletter"
import { PromoBanner } from "@/components/promo-banner"
import { WhyChooseUs } from "@/components/why-choose-us"
import { products } from "@/lib/products"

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
