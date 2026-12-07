export const authSessionQueryKey = ["auth", "session"] as const;
export const cartQueryKey = ["cart"] as const;
export const orderQueryKey = (orderId: string) => ["orders", orderId] as const;
export const orderKeysQueryKey = (orderId: string) => [...orderQueryKey(orderId), "keys"] as const;
export const productQueryKey = (slug: string) => ["store", "product", slug] as const;
export const productOffersQueryKey = (slug: string, platform = "", region = "") =>
  [...productQueryKey(slug), "offers", platform, region] as const;
