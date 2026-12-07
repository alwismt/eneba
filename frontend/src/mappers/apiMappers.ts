import type { IconName } from "../components/common/Icon";
import type {
  BackendCategoryDto,
  BackendOrderDto,
  BackendPlatformDto,
  BackendProductDto,
  BackendProductOfferDto,
  BackendProductListRequestDto,
  BackendProductListResponseDto,
  BackendRegionDto,
  AddCartItemRequestDto,
  AuthStatusDto,
  BackendCartDto,
  CategoryDto,
  CheckoutRequestDto,
  HomeContentDto,
  LoginRequestDto,
  OrderDto,
  PasswordResetRequestDto,
  PasswordUpdateRequestDto,
  ProductDetailsDto,
  ProductDto,
  ProductListResponseDto,
  RegistrationRequestDto,
  SearchQueryDto,
  SearchResponseDto,
  UpdateCartItemRequestDto,
  UserProfileDto,
} from "../types/apiContracts";
import type {
  AuthStatusResponse,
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
  StoreCatalogOption,
  StoreCategory,
  SearchRequest,
  SearchResponse,
} from "../types/catalog";
import type { CheckoutRequest } from "../types/checkout";
import type { HomeContent } from "../types/home";
import type { Category, Product, ProductDetails } from "../types/marketplace";
import type { Order, OrderDetails } from "../types/order";
import { IMAGE_BASE_URL } from "../api/config";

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

export const mapBackendProduct = (dto: BackendProductDto): Product => {
  const offer = dto.productOffer;
  const priceValue = offer ? Number(offer.price) : undefined;
  const discount = getOfferDiscount(offer);
  const platforms = dto.platforms?.map(({ id, name }) => ({ id, name }));
  const regions = dto.regions?.map(({ id, name, code }) => ({ id, name, code }));

  return {
    id: dto.id,
    slug: dto.slug,
    title: dto.name,
    productType: dto.productType,
    platform: offer?.platform?.name ?? platforms?.[0]?.name ?? "",
    oldPrice: discount ? formatBackendPrice(discount.originalPrice, offer!.currency) : "",
    price:
      offer && priceValue !== undefined && Number.isFinite(priceValue)
        ? formatBackendPrice(priceValue, offer.currency)
        : "",
    priceValue: Number.isFinite(priceValue) ? priceValue : undefined,
    currency: offer?.currency,
    discountPercent: discount?.percent,
    discount: "",
    image: resolveBackendImage(dto.thumbnail),
    offerId: offer?.id,
    platformId: offer?.platformId,
    regionId: offer?.regionId,
    region: offer?.region?.name,
    qnt: offer?.qnt,
    vendor: offer?.vendor ? mapBackendVendor(offer.vendor) : undefined,
    platforms,
    regions,
    canAddToCart: Boolean(
      offer && Number.isFinite(priceValue) && offer.status === "active" && offer.qnt > 0,
    ),
  };
};

export const mapBackendProductDetails = (
  dto: BackendProductDto,
  offers: BackendProductOfferDto[] = [],
): ProductDetails => {
  const mappedOffers = mapBackendProductOffers(offers);
  const mappedProduct = mapBackendProduct(dto);
  const platformName = mappedProduct.platforms?.[0]?.name ?? "";
  const regionName = mappedProduct.regions?.[0]?.name ?? "";

  return {
    ...mappedProduct,
    slug: dto.slug,
    description: dto.description ?? "",
    gallery: mappedProduct.image ? [mappedProduct.image] : [],
    platformName,
    region: regionName,
    releaseDate: formatReleaseDate(dto.releaseDate),
    offers: mappedOffers,
    relatedProducts: [],
  };
};

export const mapBackendProductOffers = (offers: BackendProductOfferDto[]) =>
  offers.map((offer) => {
    const priceValue = Number(offer.price);
    const discount = getOfferDiscount(offer);
    const platform = offer.platform?.name ?? "";
    const region = offer.region?.name ?? "";

    return {
      id: offer.id,
      seller: offer.vendor?.name ?? "",
      verified: offer.vendor?.verification_status === "verified",
      discount: discount ? `-${Math.round(discount.percent)}%` : "",
      price: Number.isFinite(priceValue) ? formatBackendPrice(priceValue, offer.currency) : "",
      oldPrice: discount ? formatBackendPrice(discount.originalPrice, offer.currency) : "",
      mark: platform.slice(0, 2).toUpperCase() || "OFFER",
      inStock: offer.status === "active" && offer.qnt > 0,
      priceValue: Number.isFinite(priceValue) ? priceValue : undefined,
      currency: offer.currency,
      platform,
      region,
      qnt: offer.qnt,
      vendor: offer.vendor ? mapBackendVendor(offer.vendor) : undefined,
    };
  });

const getOfferDiscount = (offer?: BackendProductOfferDto | null) => {
  if (!offer || offer.originalPrice == null || offer.discountPercent == null) return undefined;
  const originalPrice = Number(offer.originalPrice);
  const price = Number(offer.price);
  const percent = Number(offer.discountPercent);
  if (
    !Number.isFinite(originalPrice) ||
    !Number.isFinite(price) ||
    !Number.isFinite(percent) ||
    originalPrice <= price ||
    originalPrice === 0 ||
    percent <= 0
  ) {
    return undefined;
  }
  return { originalPrice, percent };
};

const mapBackendVendor = (vendor: NonNullable<BackendProductOfferDto["vendor"]>) => ({
  id: vendor.id,
  userId: vendor.userId,
  name: vendor.name,
  slug: vendor.slug,
  type: vendor.vendor_type,
  countryCode: vendor.country_code,
  status: vendor.status,
  verificationStatus: vendor.verification_status,
});

function resolveBackendImage(image?: string | null) {
  if (!image) return "";
  if (/^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(image) || image.startsWith("data:")) return image;
  if (!IMAGE_BASE_URL) return image;

  return `${IMAGE_BASE_URL.replace(/\/+$/, "")}/${image.replace(/^\/+/, "")}`;
}

export const mapBackendProductListRequest = (
  request: ProductListRequest,
): BackendProductListRequestDto => {
  const filters = {
    ...(request.filters?.productTypes?.length
      ? { product_types: request.filters.productTypes }
      : {}),
    ...(request.filters?.platform ? { platform: request.filters.platform } : {}),
    ...(request.filters?.region ? { region: request.filters.region } : {}),
    ...(request.filters?.priceMin !== undefined ? { price_min: request.filters.priceMin } : {}),
    ...(request.filters?.priceMax !== undefined ? { price_max: request.filters.priceMax } : {}),
  };

  return {
    ...(request.query ? { query: request.query } : {}),
    ...(request.categoryId ? { category_id: request.categoryId } : {}),
    ...(Object.keys(filters).length ? { filters } : {}),
    pagination: {
      page: request.page ?? 1,
      limit: request.pageSize ?? 20,
    },
    sort: request.sort ?? { by: "created_at", order: "desc" },
  };
};

export const mapBackendProductListResponse = (
  dto: BackendProductListResponseDto,
): ProductListResponse => ({
  items: dto.data.map(mapBackendProduct),
  page: dto.pagination.page,
  pageSize: dto.pagination.limit,
  totalItems: dto.pagination.totalItems,
  totalPages: dto.pagination.totalPages,
  hasNext: dto.pagination.hasNext,
  hasPrevious: dto.pagination.hasPrevious,
});

export const mapBackendCategory = (dto: BackendCategoryDto): StoreCategory => ({
  id: dto.id,
  slug: dto.slug,
  name: dto.name,
  children: (dto.children ?? []).map(mapBackendCategory),
});

export const mapBackendPlatforms = (items: BackendPlatformDto[]): StoreCatalogOption[] =>
  items.map((item) => ({ id: item.id, value: item.name, label: item.name, count: item.count }));

export const mapBackendRegions = (items: BackendRegionDto[]): StoreCatalogOption[] =>
  items.map((item) => ({ id: item.id, value: item.code, label: item.name, count: item.count }));

function formatBackendPrice(value: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency}`;
  }
}

function formatReleaseDate(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat().format(date);
}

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

export const mapUserProfile = (dto: UserProfileDto): UserProfile => {
  const name = `${dto.firstName} ${dto.lastName}`.trim();
  const initials = `${dto.firstName[0] ?? ""}${dto.lastName[0] ?? ""}`.toUpperCase();
  return { id: dto.id, name, email: dto.email, initials, emailVerified: dto.emailVerified };
};

export const mapAuthStatus = (dto: AuthStatusDto): AuthStatusResponse => ({ ...dto });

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

export const mapBackendCart = (dto: BackendCartDto): Cart => {
  const items = dto.items.map((item) => {
    const product = item.product;
    const offer = product?.productOffer;
    const price = Number(offer?.price ?? 0);
    const validPrice = Number.isFinite(price) ? price : 0;
    return {
      id: item.id,
      offerId: item.offerId,
      productSlug: product?.slug,
      currency: offer?.currency ?? "EUR",
      platform: offer?.platform?.name ?? "",
      region: offer?.region?.name ?? "",
      regionCode: offer?.region?.code,
      availabilityStatus: "unknown" as const,
      title: product?.name ?? "Unavailable product",
      image: resolveBackendImage(product?.thumbnail),
      discount: "",
      price: validPrice,
      oldPrice: validPrice,
      quantity: item.quantity,
      selected: true,
    };
  });
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return {
    id: dto.id,
    items,
    totals: { subtotal: total, discount: 0, total },
  };
};

export const mapAddCartItemRequest = (request: AddCartItemRequest): AddCartItemRequestDto => ({
  offer_id: request.offerId,
  quantity: request.quantity,
});
export const mapUpdateCartItemRequest = (
  request: UpdateCartItemRequest,
): UpdateCartItemRequestDto => ({ ...request });

export const mapCheckoutRequest = (request: CheckoutRequest): CheckoutRequestDto => ({
  cart_item_ids: request.cartItemIds,
});
export const mapBackendOrderDetails = (dto: BackendOrderDto): OrderDetails => ({
  id: dto.id ?? dto.order_id ?? "",
  userId: dto.userId,
  status: dto.status,
  paymentStatus: dto.paymentStatus,
  currency: dto.currency,
  subtotal: Number(dto.subtotal),
  discount: Number(dto.discount),
  total: Number(dto.total),
  createdAt: dto.createdAt,
  updatedAt: dto.updatedAt,
  items: dto.items.map((item) => ({
    id: item.id,
    orderId: item.orderId,
    productOfferId: item.productOfferId,
    productId: item.productId,
    productName: item.productName,
    platformName: item.platformName,
    regionName: item.regionName,
    unitPrice: Number(item.unitPrice),
    quantity: item.quantity,
    totalPrice: Number(item.totalPrice),
    fulfillmentStatus: item.fulfillmentStatus,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  })),
});

export const mapOrder = (dto: OrderDto): Order => ({
  ...dto,
  items: dto.items.map((item) => ({ ...item })),
});
