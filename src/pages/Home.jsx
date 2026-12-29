import HeroSection from "../sections/HeroSection";
import CategoriesSection from "../sections/CategoriesSection";
import HomeProductsSection from "../sections/HomeProductsSection";
import FeaturedCollectionsSection from "../sections/FeaturedCollectionsSection";
import FeaturedPromoSection from "../sections/FeaturedPromoSection";
import PromoBannerSection from "../sections/PromoBannerSection";
import TestimonialsSection from "../sections/TestimonialsSection";
import InstagramPreviewSection from "../sections/InstagramPreviewSection";
import NewsletterSection from "../sections/NewsletterSection";
import FeaturesSection from "../sections/FeaturesSection";

function Home() {
  return (
    <main className="home-page">
      <HeroSection />
      <CategoriesSection />
      <HomeProductsSection showFeatured={false} />
      <FeaturedCollectionsSection />
      <FeaturedPromoSection />
      <PromoBannerSection />
      <TestimonialsSection />
      <InstagramPreviewSection />
      <NewsletterSection />
      <FeaturesSection />
    </main>
  );
}

export default Home;
