/**
 * Backend transport contracts.
 *
 * These types describe the placeholder REST boundary only. Keep them isolated
 * from UI models so services can adapt them when the real backend contract is known.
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

export interface ProductListQueryDto {
  page?: number;
  pageSize?: number;
  query?: string;
  sort?: string;
  category?: string;
  platforms?: string[];
  regions?: string[];
  productTypes?: string[];
  genres?: string[];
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
  name: string;
  email: string;
  initials: string;
}

export interface AuthSessionDto {
  user: UserProfileDto;
  accessToken: string;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface RegistrationRequestDto {
  name: string;
  email: string;
  password: string;
}

export interface PasswordResetRequestDto {
  email: string;
}

export interface PasswordUpdateRequestDto {
  token?: string;
  password: string;
}

export interface CartItemDto {
  id: string;
  title: string;
  image: string;
  discount: string;
  price: number;
  oldPrice: number;
  quantity: number;
  selected: boolean;
}

export interface CartDto {
  id: string;
  items: CartItemDto[];
  totals: {
    subtotal: number;
    discount: number;
    total: number;
  };
}

export interface AddCartItemRequestDto {
  productId: string;
  offerId?: string;
  quantity: number;
}

export interface UpdateCartItemRequestDto {
  quantity: number;
}

export interface CheckoutRequestDto {
  cartId: string;
  payment: {
    paymentMethod: string;
    paymentToken?: string;
  };
}

export interface CheckoutResultDto {
  orderId: string;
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
