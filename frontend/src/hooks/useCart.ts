import { useEffect, useMemo, useState } from "react";
import { USE_MOCK_API } from "../api/config";
import { mockCart } from "../data/mockApi";
import { cartService } from "../services/cart.service";
import type { CartItem } from "../types/cart";
import type { Product } from "../types/marketplace";
import { useApiResource } from "./useApiResource";

export function useCart() {
  const cart = useApiResource(
    (signal) => cartService.get({ signal }),
    [],
    USE_MOCK_API ? mockCart : undefined,
  );
  const [items, setItems] = useState<CartItem[]>(() =>
    USE_MOCK_API ? structuredClone(mockCart.items) : [],
  );
  const [mutationError, setMutationError] = useState<string | null>(null);

  useEffect(() => {
    if (cart.data) setItems(cart.data.items);
  }, [cart.data]);

  const safely = (operation: Promise<unknown>) =>
    operation.catch(() => setMutationError("We couldn't update your cart. Please try again."));

  const toggleAll = (selected: boolean) => {
    setItems((current) => current.map((item) => ({ ...item, selected })));
  };
  const toggleItem = (id: string) => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item)),
    );
  };
  const removeItem = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
    void safely(cartService.removeItem(id));
  };
  const removeSelected = () => {
    setItems((current) => current.filter((item) => !item.selected));
  };
  const changeQuantity = (id: string, amount: number) => {
    let quantity = 1;
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        quantity = Math.max(1, item.quantity + amount);
        return { ...item, quantity };
      }),
    );
    void safely(cartService.updateItem(id, { quantity }));
  };

  const selectedItems = items.filter((item) => item.selected);
  const totals = useMemo(() => {
    const subtotal = selectedItems.reduce((sum, item) => sum + item.oldPrice * item.quantity, 0);
    const total = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { subtotal, discount: subtotal - total, total };
  }, [selectedItems]);

  return {
    id: cart.data?.id ?? "",
    items,
    selectedItems,
    totals,
    loading: cart.loading,
    error: mutationError ?? cart.error,
    retry: () => {
      setMutationError(null);
      cart.retry();
    },
    toggleAll,
    toggleItem,
    removeItem,
    removeSelected,
    changeQuantity,
  };
}

export function useCartActions() {
  const addProduct = (product: Product) =>
    cartService.addItem({
      productId: product.id ?? product.title,
      quantity: 1,
    });

  return { addProduct };
}
