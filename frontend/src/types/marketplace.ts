import type { IconName } from "../components/common/Icon";

export interface Product {
  id?: string;
  slug?: string;
  title: string;
  platform: string;
  productType?: string;
  oldPrice?: string;
  discountPercent?: number;
  price?: string;
  priceValue?: number;
  currency?: string;
  discount?: string;
  image: string;
  offerId?: string;
  platformId?: string;
  regionId?: string;
  region?: string;
  qnt?: number;
  vendor?: ProductVendor;
  platforms?: ProductPlatform[];
  regions?: ProductRegion[];
  canAddToCart?: boolean;
}

export interface PendingProductAction {
  type: "add-to-cart" | "buy-now";
  product: Product;
  quantity: number;
}

export interface ProductVendor {
  id: string;
  userId: string;
  name: string;
  slug: string;
  type: string;
  countryCode: string;
  status: string;
  verificationStatus: string;
}

export interface ProductPlatform {
  id: string;
  name: string;
}

export interface ProductRegion {
  id: string;
  name: string;
  code: string;
}

export interface Benefit {
  title: string;
  description: string;
  icon: IconName;
}

export interface Banner {
  id: string;
  desktopImage: string;
  mobileImage?: string;
  alt: string;
}

export interface SellerOffer {
  id: string;
  seller: string;
  discount: string;
  price: string;
  oldPrice: string;
  mark: string;
  inStock: boolean;
  verified?: boolean;
  priceValue?: number;
  currency?: string;
  platform?: string;
  region?: string;
  qnt?: number;
  vendor?: ProductVendor;
}

export interface ProductDetails extends Product {
  slug: string;
  description: string;
  gallery: string[];
  platformName: string;
  region: string;
  releaseDate: string;
  offers: SellerOffer[];
  platforms?: ProductPlatform[];
  regions?: ProductRegion[];
  relatedProducts: Product[];
}
