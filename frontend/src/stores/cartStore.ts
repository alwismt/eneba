import { create } from "zustand";
import { mockCart } from "../data/mockApi";
import type { CartItem } from "../types/cart";
import type { Product } from "../types/marketplace";

interface CartStore {
  items: CartItem[];
  addProduct: (product: Product) => void;
  toggleAll: (selected: boolean) => void;
  toggleItem: (id: string) => void;
  removeItem: (id: string) => void;
  removeSelected: () => void;
  changeQuantity: (id: string, amount: number) => void;
}

const parsePrice = (value?: string) => {
  const parsed = Number(value?.replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : undefined;
};

export const useCartStore = create<CartStore>((set) => ({
  items: structuredClone(mockCart.items),
  addProduct: (product) => {
    if (product.canAddToCart === false) return;

    const price = product.priceValue ?? parsePrice(product.price);
    if (price === undefined) return;

    const productId = product.id ?? product.slug ?? product.title;
    const id = product.offerId ? `${productId}:${product.offerId}` : productId;
    set((state) => {
      const existing = state.items.find((item) => item.id === id);
      if (existing) {
        return {
          items: state.items.map((item) =>
            item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
          ),
        };
      }

      const oldPrice = parsePrice(product.oldPrice) ?? price;
      return {
        items: [
          ...state.items,
          {
            id,
            offerId: product.offerId,
            title: product.title,
            image: product.image,
            discount: product.discount ?? "",
            price,
            oldPrice,
            currency: product.currency ?? "EUR",
            platform: product.platform,
            region: product.region,
            quantity: 1,
            selected: true,
          },
        ],
      };
    });
  },
  toggleAll: (selected) =>
    set((state) => ({ items: state.items.map((item) => ({ ...item, selected })) })),
  toggleItem: (id) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, selected: !item.selected } : item,
      ),
    })),
  removeItem: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
  removeSelected: () => set((state) => ({ items: state.items.filter((item) => !item.selected) })),
  changeQuantity: (id, amount) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, quantity: Math.max(1, item.quantity + amount) } : item,
      ),
    })),
}));
