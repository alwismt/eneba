import { useMemo } from "react";
import { useCartStore } from "../stores/cartStore";

export const useCartActions = () => ({ addProduct: useCartStore((state) => state.addProduct) });

export function useCart() {
  const items = useCartStore((state) => state.items);
  const toggleAll = useCartStore((state) => state.toggleAll);
  const toggleItem = useCartStore((state) => state.toggleItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const removeSelected = useCartStore((state) => state.removeSelected);
  const changeQuantity = useCartStore((state) => state.changeQuantity);
  const selectedItems = useMemo(() => items.filter((item) => item.selected), [items]);
  const totals = useMemo(() => {
    const subtotal = selectedItems.reduce((sum, item) => sum + item.oldPrice * item.quantity, 0);
    const total = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { subtotal, discount: subtotal - total, total };
  }, [selectedItems]);

  return {
    id: "local-cart",
    items,
    selectedItems,
    totals,
    loading: false,
    error: null,
    retry: () => undefined,
    toggleAll,
    toggleItem,
    removeItem,
    removeSelected,
    changeQuantity,
  };
}
