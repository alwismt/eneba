export interface CartItem {
  id: string;
  offerId?: string;
  currency?: string;
  platform?: string;
  region?: string;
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
  productId: string;
  offerId?: string;
  quantity: number;
}
