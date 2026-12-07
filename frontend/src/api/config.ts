export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";
export const IMAGE_BASE_URL = import.meta.env.VITE_IMAGE_BASE_URL ?? "";
export const USE_BACKEND_STORE = import.meta.env.VITE_USE_BACKEND_STORE !== "false";

export const API_ENDPOINTS = {
  home: "/home",
  products: "/products/",
  product: (resourceId: string) => endpoint("/products", resourceId),
  productById: (productId: string) => endpoint("/products/id", productId),
  productOffers: (resourceId: string) => endpoint("/products", resourceId) + "/offers",
  categories: "/categories/",
  category: (slug: string) => endpoint("/categories/slug", slug),
  categoryProducts: (slug: string) => `${endpoint("/categories/slug", slug)}/products`,
  platforms: "/catalogs/platforms",
  regions: "/catalogs/regions",
  search: "/products/search",
  trendingSearches: "/products/search/trending",
  login: "/auth/login",
  register: "/auth/register",
  forgotPassword: "/auth/forgot-password",
  resetPassword: "/auth/reset-password",
  logout: "/auth/logout",
  currentUser: "/user/",
  validateResetPassword: "/auth/reset-password/validate",
  cart: "/cart",
  cartAddItem: "/cart/item",
  cartItems: "/cart/items",
  cartItem: (resourceId: string) => endpoint("/cart/items", resourceId),
  checkout: "/orders/checkout",
  orders: "/orders",
  order: (resourceId: string) => endpoint("/orders", resourceId),
  orderKeys: (orderId: string) => `${endpoint("/orders", orderId)}/keys`,
  paymentByOrder: (orderId: string) => endpoint("/payments/order", orderId),
} as const;

// Mock mode remains the safe default until a backend contract is available.
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== "false";
export const USE_MOCK_CART_API = !API_BASE_URL && USE_MOCK_API;
// Authentication must use the backend whenever a base URL is configured unless mock mode is explicit.
export const USE_MOCK_AUTH_API = import.meta.env.VITE_USE_MOCK_API === "true" || !API_BASE_URL;

export function endpoint(path: string, resourceId?: string) {
  const normalizedPath = path.replace(/\/+$/, "");
  return resourceId ? `${normalizedPath}/${encodeURIComponent(resourceId)}` : normalizedPath;
}

export function withQuery(
  path: string,
  values: Record<string, string | number | string[] | undefined>,
) {
  const query = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (Array.isArray(value)) value.forEach((item) => query.append(key, item));
    else if (value !== undefined) query.set(key, String(value));
  });
  const serialized = query.toString();
  return serialized ? `${path}?${serialized}` : path;
}
