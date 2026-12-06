import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router";
import { ApiError, getErrorMessage } from "../api/errors";
import { USE_MOCK_CART_API } from "../api/config";
import { authSessionQueryKey, cartQueryKey } from "../api/queryKeys";
import { useAuthenticationSession } from "./useAuthentication";
import { cartService } from "../services/cart.service";
import { useAuthStore } from "../stores/authStore";
import type { AddCartItemRequest, Cart, CartItem, UpdateCartItemRequest } from "../types/cart";
import type { Product } from "../types/marketplace";

export function useCartQuery() {
  const authStatus = useAuthStore((state) => state.status);
  const handleUnauthorized = useUnauthorizedCartResponse();
  const query = useQuery({
    queryKey: cartQueryKey,
    queryFn: ({ signal }) => cartService.get({ signal }),
    enabled: authStatus === "authenticated",
    retry: false,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (query.error) handleUnauthorized(query.error);
  }, [handleUnauthorized, query.error]);

  return query;
}

export function useCartActions() {
  const queryClient = useQueryClient();
  const session = useAuthenticationSession();
  const navigate = useNavigate();
  const location = useLocation();
  const handleUnauthorized = useUnauthorizedCartResponse();
  const addPendingRef = useRef(false);
  const [checkingSession, setCheckingSession] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const refreshCart = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: cartQueryKey, exact: true });
  }, [queryClient]);

  const addMutation = useMutation({
    mutationFn: ({ request, product }: { request: AddCartItemRequest; product: Product }) =>
      cartService.addItem(request, toCartItem(product, request.offerId)),
    onSuccess: async () => {
      setActionError(null);
      setSuccessMessage("Added to your cart.");
      await refreshCart();
    },
    onError: (error) => {
      handleUnauthorized(error);
      setActionError(getErrorMessage(error));
      setSuccessMessage(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ itemId, request }: { itemId: string; request: UpdateCartItemRequest }) =>
      cartService.updateItem(itemId, request),
    onSuccess: async () => {
      setActionError(null);
      setSuccessMessage("Cart updated.");
      await refreshCart();
    },
    onError: (error) => {
      handleUnauthorized(error);
      setActionError(getErrorMessage(error));
      setSuccessMessage(null);
    },
  });

  const removeMutation = useMutation({
    mutationFn: (itemId: string) => cartService.removeItem(itemId),
    onSuccess: async () => {
      setActionError(null);
      setSuccessMessage("Item removed from your cart.");
      await refreshCart();
    },
    onError: (error) => {
      handleUnauthorized(error);
      setActionError(getErrorMessage(error));
      setSuccessMessage(null);
    },
  });

  const removeManyMutation = useMutation({
    mutationFn: (itemIds: string[]) => cartService.removeItems(itemIds),
    onSuccess: async () => {
      setActionError(null);
      setSuccessMessage("Selected items removed from your cart.");
      await refreshCart();
    },
    onError: (error) => {
      handleUnauthorized(error);
      setActionError(getErrorMessage(error));
      setSuccessMessage(null);
    },
  });

  const clearMutation = useMutation({
    mutationFn: () => cartService.clear(),
    onSuccess: async () => {
      setActionError(null);
      setSuccessMessage("Your cart is now empty.");
      await refreshCart();
    },
    onError: (error) => {
      handleUnauthorized(error);
      setActionError(getErrorMessage(error));
      setSuccessMessage(null);
    },
  });

  const addProduct = useCallback(
    async (product: Product): Promise<boolean> => {
      setActionError(null);
      setSuccessMessage(null);
      if (product.canAddToCart === false) return false;
      if (addPendingRef.current || addMutation.isPending) return false;

      addPendingRef.current = true;
      setCheckingSession(true);
      try {
        const verifiedSession = await session.refetch();
        if (!verifiedSession.data) {
          if (verifiedSession.error) handleUnauthorized(verifiedSession.error);
          navigate("/login", { state: { from: location }, replace: true });
          return false;
        }

        const offerId =
          product.offerId ||
          (USE_MOCK_CART_API ? (product.id ?? product.slug ?? product.title) : undefined);
        if (!offerId) {
          setActionError("This item has no available offer to add to your cart.");
          return false;
        }

        await addMutation.mutateAsync({
          request: { offerId, quantity: 1 },
          product,
        });
        return true;
      } catch {
        return false;
      } finally {
        addPendingRef.current = false;
        setCheckingSession(false);
      }
    },
    [addMutation, handleUnauthorized, location, navigate, session],
  );

  const updateQuantity = useCallback(
    (itemId: string, quantity: number) => {
      if (quantity < 1 || quantity > 99 || updateMutation.isPending) return;
      setActionError(null);
      setSuccessMessage(null);
      void updateMutation.mutateAsync({ itemId, request: { quantity } }).catch(() => undefined);
    },
    [updateMutation],
  );

  const removeItem = useCallback(
    (itemId: string) => {
      if (removeMutation.isPending) return;
      setActionError(null);
      setSuccessMessage(null);
      void removeMutation.mutateAsync(itemId).catch(() => undefined);
    },
    [removeMutation],
  );

  const removeItems = useCallback(
    (itemIds: string[]) => {
      if (!itemIds.length || removeManyMutation.isPending) return;
      setActionError(null);
      setSuccessMessage(null);
      void removeManyMutation.mutateAsync(itemIds).catch(() => undefined);
    },
    [removeManyMutation],
  );

  const clearCart = useCallback(() => {
    if (clearMutation.isPending) return;
    setActionError(null);
    setSuccessMessage(null);
    void clearMutation.mutateAsync().catch(() => undefined);
  }, [clearMutation]);

  return {
    addProduct,
    updateQuantity,
    removeItem,
    removeItems,
    clearCart,
    isAdding: addMutation.isPending,
    isCheckingSession: checkingSession || (session.isFetching && !session.data),
    isMutating:
      updateMutation.isPending ||
      removeMutation.isPending ||
      removeManyMutation.isPending ||
      clearMutation.isPending,
    actionError,
    successMessage,
  };
}

export function useCart() {
  const query = useCartQuery();
  const actions = useCartActions();
  const items = query.data?.items ?? [];
  const [selectedIds, setSelectedIds] = useState<string[] | null>(null);
  const displayedItems = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        selected:
          isCartItemSelectable(item) && (selectedIds === null || selectedIds.includes(item.id)),
      })),
    [items, selectedIds],
  );
  const selectedItems = useMemo(
    () => displayedItems.filter((item) => item.selected),
    [displayedItems],
  );
  const totals = useMemo(() => {
    const subtotal = selectedItems.reduce((sum, item) => sum + item.oldPrice * item.quantity, 0);
    const total = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { subtotal, discount: subtotal - total, total };
  }, [selectedItems]);
  const totalsByCurrency = useMemo(() => {
    const totals = new Map<string, { subtotal: number; total: number; quantity: number }>();
    selectedItems.forEach((item) => {
      const currency = item.currency ?? "EUR";
      const current = totals.get(currency) ?? { subtotal: 0, total: 0, quantity: 0 };
      current.subtotal += item.oldPrice * item.quantity;
      current.total += item.price * item.quantity;
      current.quantity += item.quantity;
      totals.set(currency, current);
    });
    return [...totals.entries()].map(([currency, value]) => ({
      currency,
      ...value,
      discount: value.subtotal - value.total,
    }));
  }, [selectedItems]);

  const toggleItem = (itemId: string) => {
    const item = items.find((current) => current.id === itemId);
    if (!item || !isCartItemSelectable(item)) return;
    setSelectedIds((current) => {
      const selected = current ?? items.filter(isCartItemSelectable).map((item) => item.id);
      return selected.includes(itemId)
        ? selected.filter((id) => id !== itemId)
        : [...selected, itemId];
    });
  };

  const toggleAll = (selected: boolean) => setSelectedIds(selected ? null : []);

  const removeSelected = () => {
    if (!selectedItems.length) return;
    if (selectedItems.length === items.length) actions.clearCart();
    else actions.removeItems(selectedItems.map((item) => item.id));
    setSelectedIds(null);
  };

  return {
    id: query.data?.id ?? "",
    items: displayedItems,
    selectedItems,
    totals,
    totalsByCurrency,
    currency: selectedItems[0]?.currency ?? items[0]?.currency ?? "EUR",
    loading: query.isPending,
    isRefreshing: query.isFetching,
    error: query.error ? getErrorMessage(query.error) : null,
    actionError: actions.actionError,
    successMessage: actions.successMessage,
    isMutating: actions.isMutating,
    hasOutOfStockItems: items.some((item) => item.availabilityStatus === "out_of_stock"),
    hasUnknownAvailability: items.some((item) => item.availabilityStatus === "unknown"),
    hasInsufficientAvailability: selectedItems.some(
      (item) =>
        item.availabilityStatus === "available" &&
        item.availableQuantity !== undefined &&
        item.quantity > item.availableQuantity,
    ),
    canCheckout:
      items.length > 0 &&
      selectedItems.length > 0 &&
      !query.isFetching &&
      !query.error &&
      selectedItems.every(
        (item) =>
          item.availabilityStatus === "available" &&
          item.availableQuantity !== undefined &&
          item.availableQuantity > 0 &&
          item.quantity <= item.availableQuantity,
      ),
    selectableItems: displayedItems.filter(isCartItemSelectable),
    isAdding: actions.isAdding,
    retry: () => void query.refetch(),
    toggleAll,
    toggleItem,
    removeItem: actions.removeItem,
    removeSelected,
    changeQuantity: (itemId: string, amount: number) => {
      const item = items.find((current) => current.id === itemId);
      if (
        item &&
        !query.isFetching &&
        (item.availabilityStatus === undefined || item.availabilityStatus === "available") &&
        (amount <= 0 ||
          item.availableQuantity === undefined ||
          item.quantity < item.availableQuantity)
      ) {
        actions.updateQuantity(itemId, Math.max(1, Math.min(99, item.quantity + amount)));
      }
    },
  };
}

function useUnauthorizedCartResponse() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const clearAuthentication = useAuthStore((state) => state.clearAuthentication);

  return useCallback(
    (error: unknown) => {
      if (!(error instanceof ApiError) || error.status !== 401) return;

      clearAuthentication();
      queryClient.removeQueries({ queryKey: cartQueryKey, exact: true });
      queryClient.removeQueries({ queryKey: authSessionQueryKey, exact: true });
      navigate("/login", { state: { from: location }, replace: true });
    },
    [clearAuthentication, location, navigate, queryClient],
  );
}

function toCartItem(
  product: Product,
  offerId: string,
): Omit<CartItem, "id" | "quantity" | "selected"> {
  const parsedPrice = product.priceValue ?? Number(product.price?.replace(/[^\d.-]/g, ""));
  const price = Number.isFinite(parsedPrice) ? parsedPrice : 0;
  const availableQuantity = product.qnt ?? (USE_MOCK_CART_API ? 99 : undefined);
  return {
    offerId,
    currency: product.currency ?? "EUR",
    platform: product.platform,
    region: product.region,
    title: product.title,
    image: product.image,
    discount: product.discount ?? "",
    price,
    oldPrice: price,
    availableQuantity,
    availabilityStatus:
      availableQuantity === undefined
        ? "unknown"
        : availableQuantity > 0
          ? "available"
          : "out_of_stock",
  };
}

function isCartItemSelectable(item: CartItem) {
  return item.availabilityStatus === "available" && (item.availableQuantity ?? 0) > 0;
}
