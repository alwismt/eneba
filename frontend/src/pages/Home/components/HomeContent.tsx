import giftBanner from "../../../assets/images/gift-banner.jpg";
import AsyncState from "../../../components/common/AsyncState";
import { CategoryNavigation } from "../../../components/navigation/CategoryNavigation";
import { ProductSection } from "../../../components/product/ProductSection";
import { Benefits } from "../../../components/sections/Benefits";
import { HeroBanner } from "../../../components/sections/HeroBanner";
import { PopularGiftCards } from "../../../components/sections/PopularGiftCards";
import { useHomeData } from "../../../hooks/useHomeData";
import { MobileLayout } from "../../../layouts/MobileLayout";
import type { Product } from "../../../types/marketplace";

interface HomeContentProps {
  onAdd: (product: Product) => void;
  onWish: () => void;
}

export function HomeContent({ onAdd, onWish }: HomeContentProps) {
  const { data, error, loading, retry } = useHomeData();

  if (loading && !data) return <AsyncState type="loading" />;
  if (error && !data) return <AsyncState type="error" message={error} onRetry={retry} />;
  if (!data) return <AsyncState type="empty" />;

  return (
    <>
      <HeroBanner banners={data.banners} />
      <CategoryNavigation
        desktopCategories={data.desktopCategories}
        mobileCategories={data.mobileCategories}
      />
      <MobileLayout>
        <PopularGiftCards />
      </MobileLayout>
      <ProductSection
        title="Best deals"
        products={data.featuredProducts}
        linkText="See all deals"
        onAdd={onAdd}
        onWish={onWish}
      />
      <div className="desktop-only gift-banner">
        <img src={giftBanner} alt="Gift cards for your favorite platforms" />
      </div>
      <ProductSection
        kind="trending"
        title="Trending games"
        products={data.trendingProducts}
        linkText="See more"
        onAdd={onAdd}
        onWish={onWish}
      />
      <Benefits benefits={data.benefits} />
    </>
  );
}
