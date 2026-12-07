/**
 * Backend transport contracts.
 *
 * These types describe backend transport contracts. Keep them isolated from UI models
 * so services can adapt them without exposing wire formats to pages.
 */
export interface ProductDto {
  id?: string;
  title: string;
  platform: string;
  oldPrice: string;
  price: string;
  discount: string;
  image: string;
}

export interface SellerOfferDto {
  id: string;
  seller: string;
  discount: string;
  price: string;
  oldPrice: string;
  mark: string;
  inStock: boolean;
}

export interface ProductDetailsDto extends ProductDto {
  slug: string;
  description: string;
  gallery: string[];
  platformName: string;
  region: string;
  releaseDate: string;
  offers: SellerOfferDto[];
  relatedProducts: ProductDto[];
}

export interface CategoryDto {
  id?: string;
  slug?: string;
  label: string;
  icon: string;
}

export interface BenefitDto {
  title: string;
  description: string;
  icon: string;
}

export interface BannerDto {
  id: string;
  desktopImage: string;
  mobileImage?: string;
  alt: string;
}

export interface ProductListResponseDto {
  items: ProductDto[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface BackendProductOfferDto {
  id: string;
  productId: string;
  vendorId: string;
  platformId: string;
  regionId: string;
  price: number | string;
  originalPrice?: number | string | null;
  discountPercent?: number | string | null;
  currency: string;
  qnt: number;
  status?: string;
  platform?: BackendPlatformDto | null;
  region?: BackendRegionDto | null;
  vendor?: BackendVendorDto | null;
}

export interface BackendPlatformDto {
  id: string;
  name: string;
  count: number;
}

export interface BackendRegionDto {
  id: string;
  name: string;
  code: string;
  count: number;
}

export interface BackendVendorDto {
  id: string;
  userId: string;
  name: string;
  slug: string;
  vendor_type: string;
  country_code: string;
  status: string;
  verification_status: string;
}

export interface BackendProductDto {
  id: string;
  name: string;
  slug: string;
  productType: "game" | "gift_card" | "subscription" | string;
  categoryId: string;
  description?: string | null;
  thumbnail?: string | null;
  releaseDate?: string | null;
  status: string;
  platforms: BackendPlatformDto[];
  regions: BackendRegionDto[];
  productOffer?: BackendProductOfferDto | null;
}

export interface BackendPaginationDto {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface BackendProductListResponseDto {
  data: BackendProductDto[];
  pagination: BackendPaginationDto;
  filters?: {
    product_types?: string[];
    platform?: string;
    region?: string;
    price_min?: number;
    price_max?: number;
  };
  sort?: { by?: string; order?: string };
}

export interface BackendProductListRequestDto {
  query?: string;
  category_id?: string;
  filters?: {
    product_types?: string[];
    platform?: string;
    region?: string;
    price_min?: number;
    price_max?: number;
  };
  pagination: { page: number; limit: number };
  sort: { by: "created_at" | "name" | "best_deals"; order: "asc" | "desc" };
}

export interface BackendCategoryDto {
  id: string;
  name: string;
  slug: string;
  parentId?: string;
  children?: BackendCategoryDto[];
}

export interface SearchResponseDto {
  items: ProductDto[];
  totalItems: number;
}

export interface SearchQueryDto {
  query: string;
  limit?: number;
}

export interface HomeContentDto {
  banners: BannerDto[];
  desktopCategories: CategoryDto[];
  mobileCategories: CategoryDto[];
  featuredProducts: ProductDto[];
  trendingProducts: ProductDto[];
  benefits: BenefitDto[];
}

export interface UserProfileDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  emailVerified: boolean;
}

export interface AuthStatusDto {
  status: "ok" | "error";
  message: string;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface RegistrationRequestDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface PasswordResetRequestDto {
  email: string;
}

export interface PasswordUpdateRequestDto {
  token: string;
  password: string;
}

export interface BackendCartProductDto {
  id: string;
  name: string;
  description?: string | null;
  slug: string;
  productType: string;
  categoryId: string;
  thumbnail?: string | null;
  releaseDate?: string | null;
  status: string;
  productOffer?: BackendProductOfferDto | null;
}

export interface BackendCartItemDto {
  id: string;
  cartId: string;
  offerId: string;
  quantity: number;
  product?: BackendCartProductDto | null;
}

export interface BackendCartDto {
  id: string;
  userId: string;
  items: BackendCartItemDto[];
}

export interface AddCartItemRequestDto {
  offer_id: string;
  quantity: number;
}

export interface UpdateCartItemRequestDto {
  quantity: number;
}

export interface CheckoutRequestDto {
  cart_item_ids: string[];
}

export interface BackendOrderItemDto {
  id: string;
  orderId: string;
  productOfferId: string;
  productId: string;
  productName: string;
  platformName: string;
  regionName: string;
  unitPrice: number | string;
  quantity: number;
  totalPrice: number | string;
  fulfillmentStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface BackendOrderDto {
  id?: string;
  order_id?: string;
  userId: string;
  status: string;
  paymentStatus: string;
  currency: string;
  subtotal: number | string;
  discount: number | string;
  total: number | string;
  createdAt: string;
  updatedAt: string;
  items: BackendOrderItemDto[];
}

export interface BackendOrderKeyDto {
  id: string;
  orderItemId: string;
  productOfferId: string;
  key: string;
  status: string;
  createdAt: string;
}

export interface PaymentInitiationDto {
  id: string;
  orderId: string;
  provider: string;
  providerPaymentId?: string | null;
  amount: number | string;
  currency: string;
  status: string;
  client_secret: string;
}

export interface DigitalItemDto {
  id: string;
  title: string;
  image: string;
  key: string;
}

export interface OrderDto {
  id: string;
  displayId: string;
  customerName: string;
  customerEmail: string;
  createdAtLabel: string;
  items: DigitalItemDto[];
}
