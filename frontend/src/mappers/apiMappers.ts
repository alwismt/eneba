import type { IconName } from "../components/common/Icon";
import type {
  AddCartItemRequestDto,
  AuthSessionDto,
  CartDto,
  CategoryDto,
  CheckoutRequestDto,
  CheckoutResultDto,
  HomeContentDto,
  LoginRequestDto,
  OrderDto,
  PasswordResetRequestDto,
  PasswordUpdateRequestDto,
  ProductDetailsDto,
  ProductDto,
  ProductListQueryDto,
  ProductListResponseDto,
  RegistrationRequestDto,
  SearchQueryDto,
  SearchResponseDto,
  UpdateCartItemRequestDto,
  UserProfileDto,
} from "../types/apiContracts";
import type {
  AuthSession,
  LoginRequest,
  PasswordResetRequest,
  PasswordUpdateRequest,
  RegistrationRequest,
  UserProfile,
} from "../types/auth";
import type { AddCartItemRequest, Cart, UpdateCartItemRequest } from "../types/cart";
import type {
  ProductListRequest,
  ProductListResponse,
  SearchRequest,
  SearchResponse,
} from "../types/catalog";
import type { CheckoutRequest, CheckoutResult } from "../types/checkout";
import type { HomeContent } from "../types/home";
import type { Category, Product, ProductDetails } from "../types/marketplace";
import type { Order } from "../types/order";

export const mapProduct = (dto: ProductDto): Product => ({ ...dto });

export const mapProductDetails = (dto: ProductDetailsDto): ProductDetails => ({
  ...dto,
  offers: dto.offers.map((offer) => ({ ...offer })),
  relatedProducts: dto.relatedProducts.map(mapProduct),
});

export const mapCategory = (dto: CategoryDto): Category => ({
  ...dto,
  icon: dto.icon as IconName,
});

export const mapProductListResponse = (dto: ProductListResponseDto): ProductListResponse => ({
  ...dto,
  items: dto.items.map(mapProduct),
});

export const mapProductListRequest = (request: ProductListRequest): ProductListQueryDto => ({
  page: request.page,
  pageSize: request.pageSize,
  query: request.query,
  sort: request.sort,
  category: request.category,
  platforms: request.filters?.platforms,
  regions: request.filters?.regions,
  productTypes: request.filters?.productTypes,
  genres: request.filters?.genres,
});

export const mapSearchResponse = (dto: SearchResponseDto): SearchResponse => ({
  items: dto.items.map(mapProduct),
  totalItems: dto.totalItems,
});

export const mapSearchRequest = (request: SearchRequest): SearchQueryDto => ({ ...request });

export const mapHomeContent = (dto: HomeContentDto): HomeContent => ({
  banners: dto.banners.map((banner) => ({ ...banner })),
  desktopCategories: dto.desktopCategories.map(mapCategory),
  mobileCategories: dto.mobileCategories.map(mapCategory),
  featuredProducts: dto.featuredProducts.map(mapProduct),
  trendingProducts: dto.trendingProducts.map(mapProduct),
  benefits: dto.benefits.map((benefit) => ({
    ...benefit,
    icon: benefit.icon as IconName,
  })),
});

export const mapUserProfile = (dto: UserProfileDto): UserProfile => ({ ...dto });

export const mapAuthSession = (dto: AuthSessionDto): AuthSession => ({
  user: mapUserProfile(dto.user),
  accessToken: dto.accessToken,
});

export const mapLoginRequest = (request: LoginRequest): LoginRequestDto => ({ ...request });
export const mapRegistrationRequest = (request: RegistrationRequest): RegistrationRequestDto => ({
  ...request,
});
export const mapPasswordResetRequest = (
  request: PasswordResetRequest,
): PasswordResetRequestDto => ({ ...request });
export const mapPasswordUpdateRequest = (
  request: PasswordUpdateRequest,
): PasswordUpdateRequestDto => ({ ...request });

export const mapCart = (dto: CartDto): Cart => ({
  ...dto,
  items: dto.items.map((item) => ({ ...item })),
  totals: { ...dto.totals },
});

export const mapAddCartItemRequest = (request: AddCartItemRequest): AddCartItemRequestDto => ({
  ...request,
});
export const mapUpdateCartItemRequest = (
  request: UpdateCartItemRequest,
): UpdateCartItemRequestDto => ({ ...request });

export const mapCheckoutRequest = (request: CheckoutRequest): CheckoutRequestDto => ({
  cartId: request.cartId,
  payment: { ...request.payment },
});
export const mapCheckoutResult = (dto: CheckoutResultDto): CheckoutResult => ({ ...dto });

export const mapOrder = (dto: OrderDto): Order => ({
  ...dto,
  items: dto.items.map((item) => ({ ...item })),
});
