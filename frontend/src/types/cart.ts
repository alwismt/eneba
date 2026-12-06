export interface CartItem {
  id: string;
  offerId?: string;
  productSlug?: string;
  currency?: string;
  platform?: string;
  region?: string;
  regionCode?: string;
  availableQuantity?: number;
  availabilityStatus?: "available" | "out_of_stock" | "unknown";
  title: string;
  image: string;
  discount: string;
  price: number;
  oldPrice: number;
  quantity: number;
  selected: boolean;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  total: number;
}

export interface Cart {
  id: string;
  items: CartItem[];
  totals: CartTotals;
}

export interface UpdateCartItemRequest {
  quantity: number;
}

export interface AddCartItemRequest {
  offerId: string;
  quantity: number;
}
