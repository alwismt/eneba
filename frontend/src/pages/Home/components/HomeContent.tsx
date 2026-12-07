import AsyncState from "../../../components/common/AsyncState";
import { CategoryNavigation } from "../../../components/navigation/CategoryNavigation";
import { ProductSection } from "../../../components/product/ProductSection";
import { Benefits } from "../../../components/sections/Benefits";
import { HeroBanner } from "../../../components/sections/HeroBanner";
import { PopularGiftCards } from "../../../components/sections/PopularGiftCards";
import { useProducts } from "../../../hooks/useCatalog";
import { MobileLayout } from "../../../layouts/MobileLayout";
import { IMAGE_BASE_URL } from "../../../api/config";
import { benefits } from "../../../data/marketplace";
import type { Banner } from "../../../types/marketplace";
import type { Product } from "../../../types/marketplace";
import type { CheckoutResult } from "../../../types/checkout";

const bannerImage = (filename: string) =>
  `${IMAGE_BASE_URL.replace(/\/+$/, "")}/banner/${filename}`;

const homeBanners: Banner[] = [
  {
    id: "featured",
    desktopImage: bannerImage("here-desktop.webp"),
    alt: "Featured marketplace promotion",
  },
  {
    id: "promo-1",
    desktopImage: bannerImage("promo-1.webp"),
    alt: "Featured promotion",
  },
  {
    id: "promo-2",
    desktopImage: bannerImage("promo-2.webp"),
    alt: "Featured promotion",
  },
];

const giftBannerImage = bannerImage("gifet-banner.webp");

interface HomeContentProps {
  onAdd: (product: Product) => Promise<boolean>;
  onBuyNow: (product: Product) => Promise<CheckoutResult | null>;
  isAdding?: boolean;
  isCheckingSession?: boolean;
  isBuying?: boolean;
}

export function HomeContent({
  onAdd,
  onBuyNow,
  isAdding,
  isCheckingSession,
  isBuying,
}: HomeContentProps) {
  const bestDeals = useProducts({
    page: 1,
    pageSize: 15,
    sort: { by: "best_deals", order: "desc" },
  });
  const newReleases = useProducts({
    page: 1,
    pageSize: 15,
    sort: { by: "created_at", order: "desc" },
  });

  return (
    <>
      <HeroBanner banners={homeBanners} />
      <CategoryNavigation />
      <MobileLayout>
        <PopularGiftCards />
      </MobileLayout>
      <ProductSection
        title="Best deals"
        showSixProductsOnMobile
        products={(bestDeals.data?.items ?? []).slice(0, 6)}
        status={
          bestDeals.isPending ? (
            <AsyncState type="loading" />
          ) : bestDeals.error && !bestDeals.data ? (
            <AsyncState
              type="error"
              message="We couldn’t load best deals."
              onRetry={() => void bestDeals.refetch()}
            />
          ) : !bestDeals.data?.items.length ? (
            <AsyncState type="empty" message="No best deals are available right now." />
          ) : undefined
        }
        linkText="See all deals"
        linkTo="/store?sort=best-deals"
        onAdd={onAdd}
        onBuyNow={onBuyNow}
        isAdding={isAdding}
        isCheckingSession={isCheckingSession}
        isBuying={isBuying}
      />
      <div className="desktop-only gift-banner">
        <img src={giftBannerImage} alt="Gift cards for your favorite platforms" />
      </div>
      <ProductSection
        kind="trending"
        title="New Releases"
        showSixProductsOnMobile
        products={(newReleases.data?.items ?? []).slice(0, 6)}
        status={
          newReleases.isPending ? (
            <AsyncState type="loading" />
          ) : newReleases.error && !newReleases.data ? (
            <AsyncState
              type="error"
              message="We couldn’t load new releases."
              onRetry={() => void newReleases.refetch()}
            />
          ) : !newReleases.data?.items.length ? (
            <AsyncState type="empty" message="No new releases are available right now." />
          ) : undefined
        }
        linkText="See more"
        linkTo="/store?sort=newest"
        onAdd={onAdd}
        onBuyNow={onBuyNow}
        isAdding={isAdding}
        isCheckingSession={isCheckingSession}
        isBuying={isBuying}
      />
      <Benefits benefits={benefits} />
    </>
  );
}
