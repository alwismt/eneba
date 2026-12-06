import { useState } from "react";
import { useCartActions } from "../../hooks/useCart";
import { MainLayout } from "../../layouts/MainLayout";
import AsyncState from "../../components/common/AsyncState";
import { HomeContent } from "./components/HomeContent";

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [wishCount, setWishCount] = useState(0);
  const cart = useCartActions();

  return (
    <MainLayout
      menuOpen={menuOpen}
      onCloseMenu={() => setMenuOpen(false)}
      onOpenMenu={() => setMenuOpen(true)}
    >
      <HomeContent
        onAdd={cart.addProduct}
        onWish={() => setWishCount((count) => count + 1)}
        isAdding={cart.isAdding}
        isCheckingSession={cart.isCheckingSession}
      />
      {cart.successMessage && <p role="status">{cart.successMessage}</p>}
      <div className="sr-only" aria-live="polite">
        {wishCount} wishlist items. {cart.successMessage ?? ""}
      </div>
      {cart.actionError && <AsyncState type="error" message={cart.actionError} />}
    </MainLayout>
  );
}
