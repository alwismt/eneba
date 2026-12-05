import type { Banner, Benefit, Category, Product } from "./marketplace";

export interface HomeContent {
  banners: Banner[];
  desktopCategories: Category[];
  mobileCategories: Category[];
  featuredProducts: Product[];
  trendingProducts: Product[];
  benefits: Benefit[];
}
