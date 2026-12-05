import type { IconName } from "../components/common/Icon";

export interface Product {
  id?: string;
  title: string;
  platform: string;
  oldPrice: string;
  price: string;
  discount: string;
  image: string;
}

export interface Category {
  id?: string;
  slug?: string;
  label: string;
  icon: IconName;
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
}

export interface ProductDetails extends Product {
  slug: string;
  description: string;
  gallery: string[];
  platformName: string;
  region: string;
  releaseDate: string;
  offers: SellerOffer[];
  relatedProducts: Product[];
}
