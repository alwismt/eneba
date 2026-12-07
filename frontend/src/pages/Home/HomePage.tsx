import { useState } from "react";
import { useCartActions } from "../../hooks/useCart";
import { MainLayout } from "../../layouts/MainLayout";
import AsyncState from "../../components/common/AsyncState";
import { HomeContent } from "./components/HomeContent";
import { useBuyNow } from "../../hooks/useCheckout";

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const cart = useCartActions();
  const buyNow = useBuyNow();

  const handleBuyNow = async (product: Parameters<typeof cart.addProduct>[0]) => {
    if (!product.offerId) return null;
    try {
      return await buyNow.execute({ offerId: product.offerId, quantity: 1 }, product);
    } catch {
      return null;
    }
  };

  return (
    <MainLayout
      menuOpen={menuOpen}
      onCloseMenu={() => setMenuOpen(false)}
      onOpenMenu={() => setMenuOpen(true)}
    >
      <HomeContent
        onAdd={cart.addProduct}
        onBuyNow={handleBuyNow}
        isAdding={cart.isAdding}
        isCheckingSession={cart.isCheckingSession}
        isBuying={buyNow.loading}
      />
      {cart.successMessage && <p role="status">{cart.successMessage}</p>}
      <div className="sr-only" aria-live="polite">
        {cart.successMessage ?? ""}
      </div>
      {cart.actionError && <AsyncState type="error" message={cart.actionError} />}
      {buyNow.error && <AsyncState type="error" message={buyNow.error} />}
    </MainLayout>
  );
}
