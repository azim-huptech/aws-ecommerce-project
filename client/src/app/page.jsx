import HeroCarousel from '@/components/home/HeroCarousel';
import IngredientRail from '@/components/home/IngredientRail';
import ProductGrid from '@/components/home/ProductGrid';
import TrustBanner from '@/components/home/TrustBanner';
import Testimonials from '@/components/home/Testimonials';

export default function HomePage() {
  return (
    <>
      <HeroCarousel />
      <IngredientRail />
      <ProductGrid title="Best Sellers" params="bestseller=true&limit=8" link="/collections?sort=bestselling" />
      <ProductGrid title="New Launches" params="newLaunch=true&limit=8" link="/collections?sort=-createdAt" />
      <TrustBanner />
      <Testimonials />
    </>
  );
}
